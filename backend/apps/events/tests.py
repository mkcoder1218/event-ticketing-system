
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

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


class EventAPITests(APITestCase):
    def setUp(self):
        self.organizer = User.objects.create_user(
            username="organizer1",
            email="organizer1@example.com",
            password="StrongPassword123!",
            role=User.Role.ORGANIZER,
        )
        self.other_organizer = User.objects.create_user(
            username="organizer2",
            email="organizer2@example.com",
            password="StrongPassword123!",
            role=User.Role.ORGANIZER,
        )
        self.attendee = User.objects.create_user(
            username="attendee1",
            email="attendee1@example.com",
            password="StrongPassword123!",
            role=User.Role.ATTENDEE,
        )
        self.door_staff = User.objects.create_user(
            username="doorstaff1",
            email="doorstaff1@example.com",
            password="StrongPassword123!",
            role=User.Role.DOOR_STAFF,
        )

        self.now = timezone.now()
        self.published_event = self._create_event(
            organizer=self.organizer,
            title="Published Tech Summit",
            slug="published-tech-summit",
            status=Event.Status.PUBLISHED,
            published_at=self.now - timedelta(days=1),
        )
        self.draft_event = self._create_event(
            organizer=self.organizer,
            title="Draft Music Fest",
            slug="draft-music-fest",
            status=Event.Status.DRAFT,
        )
        self.cancelled_event = self._create_event(
            organizer=self.organizer,
            title="Cancelled Meetup",
            slug="cancelled-meetup",
            status=Event.Status.CANCELLED,
        )
        self.other_draft_event = self._create_event(
            organizer=self.other_organizer,
            title="Other Organizer Draft",
            slug="other-organizer-draft",
            status=Event.Status.DRAFT,
        )
        self.other_published_event = self._create_event(
            organizer=self.other_organizer,
            title="Other Organizer Published",
            slug="other-organizer-published",
            status=Event.Status.PUBLISHED,
            published_at=self.now - timedelta(hours=6),
        )

    def _create_event(self, **overrides):
        data = {
            "organizer": self.organizer,
            "title": "Sample Event",
            "slug": "sample-event",
            "description": "Sample event description.",
            "venue_name": "Addis Convention Center",
            "venue_address": "Addis Ababa, Ethiopia",
            "starts_at": self.now + timedelta(days=10),
            "ends_at": self.now + timedelta(days=10, hours=4),
            "ticket_price": Decimal("250.00"),
            "ticket_quantity": 100,
        }
        data.update(overrides)
        return Event.objects.create(**data)

    def _authenticate(self, user):
        if user is None:
            self.client.credentials()
            return
        token = str(RefreshToken.for_user(user).access_token)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def _valid_payload(self, **overrides):
        payload = {
            "title": "New Developer Conference",
            "slug": "new-developer-conference",
            "description": "Annual developer conference.",
            "venue_name": "Skylight Hotel",
            "venue_address": "Bole, Addis Ababa",
            "starts_at": (self.now + timedelta(days=15)).isoformat(),
            "ends_at": (self.now + timedelta(days=15, hours=6)).isoformat(),
            "ticket_price": "450.00",
            "currency": "ETB",
            "ticket_quantity": 200,
        }
        payload.update(overrides)
        return payload

    # --- Public access ---

    def test_anonymous_can_browse_only_published_events(self):
        response = self.client.get(reverse("events:event-list-create"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        slugs = {item["slug"] for item in response.data}
        self.assertEqual(
            slugs,
            {self.published_event.slug, self.other_published_event.slug},
        )

    def test_anonymous_can_retrieve_published_event_by_slug(self):
        response = self.client.get(
            reverse("events:event-detail", kwargs={"slug": self.published_event.slug})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["slug"], self.published_event.slug)
        self.assertEqual(response.data["status"], Event.Status.PUBLISHED)

    def test_anonymous_cannot_retrieve_draft_or_cancelled_event(self):
        for event in (self.draft_event, self.cancelled_event):
            response = self.client.get(
                reverse("events:event-detail", kwargs={"slug": event.slug})
            )
            self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    # --- Authentication and roles ---

    def test_anonymous_cannot_create_event(self):
        response = self.client.post(
            reverse("events:event-list-create"),
            data=self._valid_payload(),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_attendee_cannot_create_event(self):
        self._authenticate(self.attendee)
        response = self.client.post(
            reverse("events:event-list-create"),
            data=self._valid_payload(),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_door_staff_cannot_create_event(self):
        self._authenticate(self.door_staff)
        response = self.client.post(
            reverse("events:event-list-create"),
            data=self._valid_payload(),
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_organizer_can_create_draft_event(self):
        self._authenticate(self.organizer)
        response = self.client.post(
            reverse("events:event-list-create"),
            data=self._valid_payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        created = Event.objects.get(slug="new-developer-conference")
        self.assertEqual(created.organizer, self.organizer)
        self.assertEqual(created.status, Event.Status.DRAFT)
        self.assertIsNone(created.published_at)

    # --- Ownership and authorization ---

    def test_organizer_can_retrieve_own_events_including_draft_and_cancelled(self):
        self._authenticate(self.organizer)
        response = self.client.get(reverse("events:event-mine"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        slugs = {item["slug"] for item in response.data}
        self.assertEqual(
            slugs,
            {
                self.published_event.slug,
                self.draft_event.slug,
                self.cancelled_event.slug,
            },
        )

    def test_organizer_can_retrieve_own_draft_event_by_slug(self):
        self._authenticate(self.organizer)
        response = self.client.get(
            reverse("events:event-detail", kwargs={"slug": self.draft_event.slug})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["slug"], self.draft_event.slug)

    def test_organizer_cannot_retrieve_another_organizers_private_event(self):
        self._authenticate(self.organizer)
        response = self.client.get(
            reverse("events:event-detail", kwargs={"slug": self.other_draft_event.slug})
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_organizer_cannot_update_another_organizers_event(self):
        self._authenticate(self.organizer)
        for target in (self.other_draft_event, self.other_published_event):
            response = self.client.patch(
                reverse("events:event-detail", kwargs={"slug": target.slug}),
                data={"title": "Hijacked Title"},
                format="json",
            )
            self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_organizer_cannot_publish_another_organizers_event(self):
        self._authenticate(self.organizer)
        response = self.client.post(
            reverse("events:event-publish", kwargs={"slug": self.other_draft_event.slug})
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.other_draft_event.refresh_from_db()
        self.assertEqual(self.other_draft_event.status, Event.Status.DRAFT)

    def test_attendee_and_door_staff_cannot_access_organizer_operations(self):
        for user in (self.attendee, self.door_staff):
            self._authenticate(user)

            mine_resp = self.client.get(reverse("events:event-mine"))
            self.assertEqual(mine_resp.status_code, status.HTTP_403_FORBIDDEN)

            patch_resp = self.client.patch(
                reverse("events:event-detail", kwargs={"slug": self.draft_event.slug}),
                data={"title": "Blocked"},
                format="json",
            )
            self.assertEqual(patch_resp.status_code, status.HTTP_403_FORBIDDEN)

            publish_resp = self.client.post(
                reverse("events:event-publish", kwargs={"slug": self.draft_event.slug})
            )
            self.assertEqual(publish_resp.status_code, status.HTTP_403_FORBIDDEN)

    def test_anonymous_cannot_access_organizer_operations(self):
        mine_resp = self.client.get(reverse("events:event-mine"))
        self.assertEqual(mine_resp.status_code, status.HTTP_401_UNAUTHORIZED)

        patch_resp = self.client.patch(
            reverse("events:event-detail", kwargs={"slug": self.draft_event.slug}),
            data={"title": "Blocked"},
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_401_UNAUTHORIZED)

        publish_resp = self.client.post(
            reverse("events:event-publish", kwargs={"slug": self.draft_event.slug})
        )
        self.assertEqual(publish_resp.status_code, status.HTTP_401_UNAUTHORIZED)

    # --- Validation, updates, and publishing ---

    def test_invalid_event_data_is_rejected(self):
        self._authenticate(self.organizer)

        invalid_cases = [
            self._valid_payload(ticket_price="-5.00"),
            self._valid_payload(ticket_quantity=0),
            self._valid_payload(
                starts_at=(self.now + timedelta(days=10)).isoformat(),
                ends_at=(self.now + timedelta(days=9)).isoformat(),
            ),
            self._valid_payload(
                starts_at=(self.now + timedelta(days=10)).isoformat(),
                ends_at=(self.now + timedelta(days=10)).isoformat(),
            ),
            self._valid_payload(title="   "),
            self._valid_payload(description="   "),
            self._valid_payload(venue_name="   "),
            self._valid_payload(venue_address="   "),
            self._valid_payload(currency="12"),
            self._valid_payload(slug=self.published_event.slug),
        ]

        for payload in invalid_cases:
            response = self.client.post(
                reverse("events:event-list-create"),
                data=payload,
                format="json",
            )
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_owner_can_update_own_event_with_validation(self):
        self._authenticate(self.organizer)

        bad_patch = self.client.patch(
            reverse("events:event-detail", kwargs={"slug": self.draft_event.slug}),
            data={"ends_at": (self.draft_event.starts_at - timedelta(hours=1)).isoformat()},
            format="json",
        )
        self.assertEqual(bad_patch.status_code, status.HTTP_400_BAD_REQUEST)

        good_patch = self.client.patch(
            reverse("events:event-detail", kwargs={"slug": self.draft_event.slug}),
            data={"title": "Updated Draft Music Fest", "ticket_price": "300.00"},
            format="json",
        )
        self.assertEqual(good_patch.status_code, status.HTTP_200_OK)
        self.draft_event.refresh_from_db()
        self.assertEqual(self.draft_event.title, "Updated Draft Music Fest")
        self.assertEqual(self.draft_event.ticket_price, Decimal("300.00"))

    def test_clients_cannot_override_protected_fields(self):
        self._authenticate(self.organizer)
        fake_published_at = (self.now - timedelta(days=5)).isoformat()

        create_resp = self.client.post(
            reverse("events:event-list-create"),
            data=self._valid_payload(
                organizer=self.other_organizer.id,
                status=Event.Status.PUBLISHED,
                published_at=fake_published_at,
            ),
            format="json",
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        created = Event.objects.get(slug="new-developer-conference")
        self.assertEqual(created.organizer, self.organizer)
        self.assertEqual(created.status, Event.Status.DRAFT)
        self.assertIsNone(created.published_at)

        patch_resp = self.client.patch(
            reverse("events:event-detail", kwargs={"slug": created.slug}),
            data={
                "organizer": self.other_organizer.id,
                "status": Event.Status.PUBLISHED,
                "published_at": fake_published_at,
            },
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        created.refresh_from_db()
        self.assertEqual(created.organizer, self.organizer)
        self.assertEqual(created.status, Event.Status.DRAFT)
        self.assertIsNone(created.published_at)

    def test_owner_can_publish_valid_draft_event(self):
        self._authenticate(self.organizer)
        response = self.client.post(
            reverse("events:event-publish", kwargs={"slug": self.draft_event.slug})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.draft_event.refresh_from_db()
        self.assertEqual(self.draft_event.status, Event.Status.PUBLISHED)
        self.assertIsNotNone(self.draft_event.published_at)

    def test_invalid_publishing_requests_are_rejected(self):
        self._authenticate(self.organizer)

        already_published_resp = self.client.post(
            reverse("events:event-publish", kwargs={"slug": self.published_event.slug})
        )
        self.assertEqual(already_published_resp.status_code, status.HTTP_400_BAD_REQUEST)

        cancelled_resp = self.client.post(
            reverse("events:event-publish", kwargs={"slug": self.cancelled_event.slug})
        )
        self.assertEqual(cancelled_resp.status_code, status.HTTP_400_BAD_REQUEST)

        incomplete_draft = self._create_event(
            organizer=self.organizer,
            title="Incomplete Draft",
            slug="incomplete-draft",
            description="   ",
            status=Event.Status.DRAFT,
        )
        incomplete_resp = self.client.post(
            reverse("events:event-publish", kwargs={"slug": incomplete_draft.slug})
        )
        self.assertEqual(incomplete_resp.status_code, status.HTTP_400_BAD_REQUEST)
        incomplete_draft.refresh_from_db()
        self.assertEqual(incomplete_draft.status, Event.Status.DRAFT)
        self.assertIsNone(incomplete_draft.published_at)

    def test_cancelled_event_cannot_be_updated(self):
        self._authenticate(self.organizer)
        original_title = self.cancelled_event.title

        response = self.client.patch(
            reverse("events:event-detail", kwargs={"slug": self.cancelled_event.slug}),
            data={"title": "Attempted Edit"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.cancelled_event.refresh_from_db()
        self.assertEqual(self.cancelled_event.title, original_title)

    def test_duplicate_or_invalid_slug_update_is_rejected(self):
        self._authenticate(self.organizer)

        duplicate_resp = self.client.patch(
            reverse("events:event-detail", kwargs={"slug": self.draft_event.slug}),
            data={"slug": self.published_event.slug},
            format="json",
        )
        self.assertEqual(duplicate_resp.status_code, status.HTTP_400_BAD_REQUEST)

        invalid_resp = self.client.patch(
            reverse("events:event-detail", kwargs={"slug": self.draft_event.slug}),
            data={"slug": "invalid slug!"},
            format="json",
        )
        self.assertEqual(invalid_resp.status_code, status.HTTP_400_BAD_REQUEST)

        self.draft_event.refresh_from_db()
        self.assertEqual(self.draft_event.slug, "draft-music-fest")

    def test_slug_can_be_updated_and_retrieved_by_new_slug(self):
        self._authenticate(self.organizer)
        old_slug = self.draft_event.slug
        new_slug = "updated-music-fest"

        patch_resp = self.client.patch(
            reverse("events:event-detail", kwargs={"slug": old_slug}),
            data={"slug": new_slug},
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data["slug"], new_slug)

        new_get_resp = self.client.get(
            reverse("events:event-detail", kwargs={"slug": new_slug})
        )
        self.assertEqual(new_get_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(new_get_resp.data["slug"], new_slug)

        old_get_resp = self.client.get(
            reverse("events:event-detail", kwargs={"slug": old_slug})
        )
        self.assertEqual(old_get_resp.status_code, status.HTTP_404_NOT_FOUND)

    def test_currency_validation_normalizes_valid_and_rejects_invalid(self):
        self._authenticate(self.organizer)

        valid_resp = self.client.post(
            reverse("events:event-list-create"),
            data=self._valid_payload(
                slug="lowercase-currency-event",
                currency=" usd ",
            ),
            format="json",
        )
        self.assertEqual(valid_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(valid_resp.data["currency"], "USD")

        for bad_currency in ("us", "123", "EURO", "   "):
            bad_resp = self.client.post(
                reverse("events:event-list-create"),
                data=self._valid_payload(
                    slug=f"bad-currency-{bad_currency.strip() or 'blank'}",
                    currency=bad_currency,
                ),
                format="json",
            )
            self.assertEqual(bad_resp.status_code, status.HTTP_400_BAD_REQUEST)
