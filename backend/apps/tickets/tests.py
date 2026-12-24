import uuid
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.test import TestCase
from django.utils import timezone

from apps.events.models import Event

from .models import PaymentAttempt, Purchase, Ticket
from .services.purchase_service import create_purchase

User = get_user_model()


class TicketModelsTests(TestCase):
    def setUp(self):
        self.organizer = User.objects.create_user(
            username="organizer",
            email="organizer@example.com",
            password="StrongPassword123!",
            role=User.Role.ORGANIZER,
        )
        self.attendee = User.objects.create_user(
            username="attendee",
            email="attendee@example.com",
            password="StrongPassword123!",
            role=User.Role.ATTENDEE,
        )
        now = timezone.now()
        self.event = Event.objects.create(
            organizer=self.organizer,
            title="Addis Tech Expo",
            slug="addis-tech-expo",
            description="Technology exhibition.",
            venue_name="Millennium Hall",
            venue_address="Addis Ababa, Ethiopia",
            starts_at=now + timedelta(days=10),
            ends_at=now + timedelta(days=10, hours=6),
            ticket_price=Decimal("250.50"),
            ticket_quantity=500,
            status=Event.Status.PUBLISHED,
            published_at=now,
        )

    def _create_purchase(self, **overrides):
        data = {
            "attendee": self.attendee,
            "event": self.event,
            "quantity": 3,
            "unit_price": self.event.ticket_price,
        }
        data.update(overrides)
        return Purchase.objects.create(**data)

    def test_valid_purchase_calculates_total_on_server_and_defaults_to_pending(self):
        purchase = self._create_purchase(total_amount=Decimal("1.00"))

        self.assertEqual(purchase.status, Purchase.Status.PENDING)
        self.assertEqual(purchase.total_amount, Decimal("751.50"))

    def test_purchase_preserves_unit_price_when_event_price_changes(self):
        purchase = self._create_purchase()
        self.event.ticket_price = Decimal("999.00")
        self.event.save(update_fields=["ticket_price"])

        purchase.refresh_from_db()
        self.assertEqual(purchase.unit_price, Decimal("250.50"))
        self.assertEqual(purchase.total_amount, Decimal("751.50"))

    def test_purchase_recalculates_total_when_quantity_is_updated(self):
        purchase = self._create_purchase(quantity=2, unit_price=Decimal("125.25"))
        self.assertEqual(purchase.total_amount, Decimal("250.50"))

        purchase.quantity = 5
        purchase.save(update_fields=["quantity"])
        purchase.refresh_from_db()
        self.assertEqual(purchase.total_amount, Decimal("626.25"))

        purchase.quantity = 4
        purchase.save()
        purchase.refresh_from_db()
        self.assertEqual(purchase.total_amount, Decimal("501.00"))

    def test_stale_instance_status_update_does_not_overwrite_total_amount(self):
        purchase = self._create_purchase(quantity=2, unit_price=Decimal("100.00"))
        stale_purchase = Purchase.objects.get(pk=purchase.pk)

        purchase.quantity = 5
        purchase.save(update_fields=["quantity"])

        stale_purchase.status = Purchase.Status.SUCCEEDED
        stale_purchase.save(update_fields=["status"])

        purchase.refresh_from_db()
        self.assertEqual(purchase.status, Purchase.Status.SUCCEEDED)
        self.assertEqual(purchase.quantity, 5)
        self.assertEqual(purchase.total_amount, Decimal("500.00"))

    def test_empty_update_fields_does_not_insert_or_update_purchase(self):
        purchase = self._create_purchase(quantity=2)
        original_total = purchase.total_amount

        # An empty update must not persist changes to an existing instance.
        purchase.quantity = 5
        purchase.save(update_fields=[])

        purchase.refresh_from_db()
        self.assertEqual(purchase.quantity, 2)
        self.assertEqual(purchase.total_amount, original_total)

        # An empty update must not insert a new instance.
        new_purchase = Purchase(
            attendee=self.attendee,
            event=self.event,
            quantity=1,
            unit_price=Decimal("100.00"),
        )
        new_purchase.save(update_fields=[])

        self.assertIsNone(new_purchase.pk)
        self.assertEqual(Purchase.objects.count(), 1)

    def test_purchase_rejects_zero_quantity(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            self._create_purchase(quantity=0)

    def test_purchase_rejects_negative_unit_price(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            self._create_purchase(unit_price=Decimal("-1.00"))

    def test_purchase_rejects_negative_total_amount_constraint(self):
        purchase = self._create_purchase()
        with self.assertRaises(IntegrityError), transaction.atomic():
            Purchase.objects.filter(pk=purchase.pk).update(
                total_amount=Decimal("-0.01")
            )

    def test_payment_attempt_preserves_outcome_and_enforces_unique_reference(self):
        purchase = self._create_purchase()
        attempt1 = PaymentAttempt.objects.create(
            purchase=purchase,
            status=PaymentAttempt.Status.FAILED,
            transaction_reference="tx-001",
            completed_at=timezone.now(),
        )
        attempt2 = PaymentAttempt.objects.create(
            purchase=purchase,
            status=PaymentAttempt.Status.SUCCEEDED,
            transaction_reference="tx-002",
            completed_at=timezone.now(),
        )

        self.assertEqual(attempt1.provider, "simulated")
        self.assertEqual(purchase.payment_attempts.count(), 2)
        self.assertEqual(attempt1.status, PaymentAttempt.Status.FAILED)
        self.assertEqual(attempt2.status, PaymentAttempt.Status.SUCCEEDED)

        with self.assertRaises(IntegrityError), transaction.atomic():
            PaymentAttempt.objects.create(
                purchase=purchase,
                transaction_reference="tx-001",
            )

    def test_ticket_generates_unique_uuid_codes_and_protects_relationships(self):
        purchase = self._create_purchase(status=Purchase.Status.SUCCEEDED)
        ticket1 = Ticket.objects.create(
            purchase=purchase,
            event=self.event,
            attendee=self.attendee,
        )
        ticket2 = Ticket.objects.create(
            purchase=purchase,
            event=self.event,
            attendee=self.attendee,
        )

        self.assertIsInstance(ticket1.code, uuid.UUID)
        self.assertNotEqual(ticket1.code, ticket2.code)
        self.assertIsNotNone(ticket1.issued_at)

        with self.assertRaises(IntegrityError), transaction.atomic():
            Ticket.objects.create(
                purchase=purchase,
                event=self.event,
                attendee=self.attendee,
                code=ticket1.code,
            )

        with self.assertRaises(ProtectedError):
            purchase.delete()

    def test_ticket_validation_rejects_failed_or_pending_purchases(self):
        failed_purchase = self._create_purchase(status=Purchase.Status.FAILED)
        ticket = Ticket(
            purchase=failed_purchase,
            event=self.event,
            attendee=self.attendee,
        )

        with self.assertRaises(ValidationError) as ctx:
            ticket.full_clean()
        self.assertIn("purchase", ctx.exception.message_dict)

    def test_ticket_validation_rejects_mismatched_event(self):
        now = timezone.now()
        other_event = Event.objects.create(
            organizer=self.organizer,
            title="Other Event",
            slug="other-event",
            description="Another event.",
            venue_name="Skylight Hotel",
            venue_address="Addis Ababa, Ethiopia",
            starts_at=now + timedelta(days=12),
            ends_at=now + timedelta(days=12, hours=4),
            ticket_price=Decimal("100.00"),
            ticket_quantity=100,
            status=Event.Status.PUBLISHED,
            published_at=now,
        )
        succeeded_purchase = self._create_purchase(status=Purchase.Status.SUCCEEDED)
        ticket = Ticket(
            purchase=succeeded_purchase,
            event=other_event,
            attendee=self.attendee,
        )

        with self.assertRaises(ValidationError) as ctx:
            ticket.full_clean()
        self.assertIn("event", ctx.exception.message_dict)

    def test_ticket_validation_rejects_mismatched_attendee(self):
        other_attendee = User.objects.create_user(
            username="other_attendee",
            email="other_attendee@example.com",
            password="StrongPassword123!",
            role=User.Role.ATTENDEE,
        )
        succeeded_purchase = self._create_purchase(status=Purchase.Status.SUCCEEDED)
        ticket = Ticket(
            purchase=succeeded_purchase,
            event=self.event,
            attendee=other_attendee,
        )

        with self.assertRaises(ValidationError) as ctx:
            ticket.full_clean()
        self.assertIn("attendee", ctx.exception.message_dict)


class PurchaseServiceTests(TestCase):
    def setUp(self):
        self.organizer = User.objects.create_user(
            username="svc_organizer",
            email="svc_organizer@example.com",
            password="StrongPassword123!",
            role=User.Role.ORGANIZER,
        )
        self.attendee = User.objects.create_user(
            username="svc_attendee",
            email="svc_attendee@example.com",
            password="StrongPassword123!",
            role=User.Role.ATTENDEE,
        )
        self.door_staff = User.objects.create_user(
            username="svc_doorstaff",
            email="svc_doorstaff@example.com",
            password="StrongPassword123!",
            role=User.Role.DOOR_STAFF,
        )
        now = timezone.now()
        self.published_event = Event.objects.create(
            organizer=self.organizer,
            title="Published Concert",
            slug="published-concert",
            description="Live music concert.",
            venue_name="Addis Arena",
            venue_address="Addis Ababa, Ethiopia",
            starts_at=now + timedelta(days=10),
            ends_at=now + timedelta(days=10, hours=4),
            ticket_price=Decimal("350.00"),
            ticket_quantity=5,
            status=Event.Status.PUBLISHED,
            published_at=now,
        )
        self.draft_event = Event.objects.create(
            organizer=self.organizer,
            title="Draft Concert",
            slug="draft-concert",
            description="Upcoming concert.",
            venue_name="Addis Arena",
            venue_address="Addis Ababa, Ethiopia",
            starts_at=now + timedelta(days=12),
            ends_at=now + timedelta(days=12, hours=4),
            ticket_price=Decimal("200.00"),
            ticket_quantity=10,
            status=Event.Status.DRAFT,
        )
        self.cancelled_event = Event.objects.create(
            organizer=self.organizer,
            title="Cancelled Concert",
            slug="cancelled-concert",
            description="Cancelled concert.",
            venue_name="Addis Arena",
            venue_address="Addis Ababa, Ethiopia",
            starts_at=now + timedelta(days=14),
            ends_at=now + timedelta(days=14, hours=4),
            ticket_price=Decimal("200.00"),
            ticket_quantity=10,
            status=Event.Status.CANCELLED,
        )

    def _issue_tickets(self, event, count):
        succeeded_purchase = Purchase.objects.create(
            attendee=self.attendee,
            event=event,
            quantity=count,
            unit_price=event.ticket_price,
            status=Purchase.Status.SUCCEEDED,
        )
        for _ in range(count):
            Ticket.objects.create(
                purchase=succeeded_purchase,
                event=event,
                attendee=self.attendee,
            )

    def test_create_purchase_succeeds_with_server_price_and_no_tickets(self):
        purchase = create_purchase(
            attendee=self.attendee,
            event_id=self.published_event.pk,
            quantity=2,
        )

        self.assertEqual(purchase.attendee, self.attendee)
        self.assertEqual(purchase.event, self.published_event)
        self.assertEqual(purchase.quantity, 2)
        self.assertEqual(purchase.unit_price, Decimal("350.00"))
        self.assertEqual(purchase.total_amount, Decimal("700.00"))
        self.assertEqual(purchase.status, Purchase.Status.PENDING)
        self.assertEqual(Ticket.objects.filter(purchase=purchase).count(), 0)

    def test_create_purchase_rejects_non_attendee_users(self):
        for user in (self.organizer, self.door_staff):
            with self.assertRaises(PermissionDenied):
                create_purchase(
                    attendee=user,
                    event_id=self.published_event.pk,
                    quantity=1,
                )

    def test_create_purchase_rejects_unpublished_event(self):
        with self.assertRaises(ValidationError):
            create_purchase(
                attendee=self.attendee,
                event_id=self.draft_event.pk,
                quantity=1,
            )

    def test_create_purchase_rejects_cancelled_event(self):
        with self.assertRaises(ValidationError):
            create_purchase(
                attendee=self.attendee,
                event_id=self.cancelled_event.pk,
                quantity=1,
            )

    def test_create_purchase_rejects_zero_negative_and_invalid_quantities(self):
        for bad_quantity in (0, -1, -5, True, "2"):
            with self.assertRaises(ValidationError):
                create_purchase(
                    attendee=self.attendee,
                    event_id=self.published_event.pk,
                    quantity=bad_quantity,
                )

    def test_create_purchase_rejects_exceeding_available_capacity(self):
        self._issue_tickets(self.published_event, 3)

        with self.assertRaises(ValidationError):
            create_purchase(
                attendee=self.attendee,
                event_id=self.published_event.pk,
                quantity=3,
            )

        purchase = create_purchase(
            attendee=self.attendee,
            event_id=self.published_event.pk,
            quantity=2,
        )
        self.assertEqual(purchase.quantity, 2)

    def test_create_purchase_rejects_when_sold_out(self):
        self._issue_tickets(self.published_event, 5)

        with self.assertRaises(ValidationError):
            create_purchase(
                attendee=self.attendee,
                event_id=self.published_event.pk,
                quantity=1,
            )

    def test_pending_purchases_do_not_reserve_inventory(self):
        first = create_purchase(
            attendee=self.attendee,
            event_id=self.published_event.pk,
            quantity=4,
        )
        second = create_purchase(
            attendee=self.attendee,
            event_id=self.published_event.pk,
            quantity=4,
        )

        self.assertEqual(first.status, Purchase.Status.PENDING)
        self.assertEqual(second.status, Purchase.Status.PENDING)
        self.assertEqual(Ticket.objects.filter(event=self.published_event).count(), 0)

    def test_create_purchase_rejects_unauthenticated_user(self):
        with self.assertRaises(PermissionDenied):
            create_purchase(
                attendee=AnonymousUser(),
                event_id=self.published_event.pk,
                quantity=1,
            )

    def test_create_purchase_rejects_nonexistent_event(self):
        with self.assertRaises(ValidationError):
            create_purchase(
                attendee=self.attendee,
                event_id=999999,
                quantity=1,
            )

    def test_create_purchase_rejects_fractional_quantity(self):
        with self.assertRaises(ValidationError):
            create_purchase(
                attendee=self.attendee,
                event_id=self.published_event.pk,
                quantity=1.5,
            )
