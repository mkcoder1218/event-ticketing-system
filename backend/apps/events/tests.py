
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.utils import timezone

from .models import Event

User = get_user_model()


class EventModelTests(TestCase):
    def setUp(self):
        self.organizer = User.objects.create_user(
            username="organizer",
            email="organizer@example.com",
            password="StrongPassword123!",
            role=User.Role.ORGANIZER,
        )

    def create_event(self, **overrides):
        now = timezone.now()

        data = {
            "organizer": self.organizer,
            "title": "Technology Conference",
            "slug": "technology-conference",
            "description": "A technology conference.",
            "venue_name": "Addis Convention Center",
            "venue_address": "Addis Ababa, Ethiopia",
            "starts_at": now + timedelta(days=10),
            "ends_at": now + timedelta(days=10, hours=5),
            "ticket_price": Decimal("500.00"),
            "ticket_quantity": 100,
        }

        data.update(overrides)
        return Event.objects.create(**data)

    def test_event_defaults_to_draft(self):
        event = self.create_event()

        self.assertEqual(event.status, Event.Status.DRAFT)
        self.assertEqual(event.currency, "ETB")
        self.assertIsNone(event.published_at)

    def test_event_is_assigned_to_organizer(self):
        event = self.create_event()

        self.assertEqual(event.organizer, self.organizer)

    def test_event_rejects_negative_ticket_price(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            self.create_event(ticket_price=Decimal("-1.00"))

    def test_event_rejects_zero_ticket_quantity(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            self.create_event(ticket_quantity=0)

    def test_event_rejects_end_before_start(self):
        now = timezone.now()

        with self.assertRaises(IntegrityError), transaction.atomic():
            self.create_event(
                starts_at=now + timedelta(days=10),
                ends_at=now + timedelta(days=9),
            )
