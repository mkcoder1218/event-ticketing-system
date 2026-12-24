from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.test import TestCase
from django.utils import timezone

from apps.events.models import Event
from apps.tickets.models import Purchase, Ticket

from .models import CheckIn

User = get_user_model()


class CheckInModelTests(TestCase):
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
        self.door_staff = User.objects.create_user(
            username="doorstaff",
            email="doorstaff@example.com",
            password="StrongPassword123!",
            role=User.Role.DOOR_STAFF,
        )
        now = timezone.now()
        self.event = Event.objects.create(
            organizer=self.organizer,
            title="CheckIn Summit",
            slug="checkin-summit",
            description="Summit event.",
            venue_name="Skylight Hotel",
            venue_address="Addis Ababa, Ethiopia",
            starts_at=now + timedelta(days=5),
            ends_at=now + timedelta(days=5, hours=4),
            ticket_price=Decimal("100.00"),
            ticket_quantity=100,
            status=Event.Status.PUBLISHED,
            published_at=now,
        )
        self.purchase = Purchase.objects.create(
            attendee=self.attendee,
            event=self.event,
            quantity=1,
            unit_price=self.event.ticket_price,
            status=Purchase.Status.SUCCEEDED,
        )
        self.ticket = Ticket.objects.create(
            purchase=self.purchase,
            event=self.event,
            attendee=self.attendee,
        )

    def test_valid_checkin_creation(self):
        checkin = CheckIn.objects.create(
            ticket=self.ticket,
            checked_in_by=self.door_staff,
        )

        self.assertEqual(checkin.ticket, self.ticket)
        self.assertEqual(checkin.checked_in_by, self.door_staff)
        self.assertEqual(self.ticket.checkin, checkin)
        self.assertIsNotNone(checkin.checked_in_at)

    def test_ticket_can_have_at_most_one_checkin(self):
        CheckIn.objects.create(
            ticket=self.ticket,
            checked_in_by=self.door_staff,
        )

        with self.assertRaises(IntegrityError), transaction.atomic():
            CheckIn.objects.create(
                ticket=self.ticket,
                checked_in_by=self.door_staff,
            )

    def test_checkin_protects_ticket_and_staff_from_deletion(self):
        CheckIn.objects.create(
            ticket=self.ticket,
            checked_in_by=self.door_staff,
        )

        with self.assertRaises(ProtectedError):
            self.ticket.delete()

        with self.assertRaises(ProtectedError):
            self.door_staff.delete()
