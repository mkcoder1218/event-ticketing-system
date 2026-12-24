
from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase

User = get_user_model()


class UserModelTests(TestCase):
    def test_attendee_is_the_default_role(self):
        user = User.objects.create_user(
            username="attendee1",
            email="attendee@example.com",
            password="StrongPassword123!",
        )

        self.assertEqual(user.role, User.Role.ATTENDEE)

    def test_user_can_have_organizer_role(self):
        user = User.objects.create_user(
            username="organizer1",
            email="organizer@example.com",
            password="StrongPassword123!",
            role=User.Role.ORGANIZER,
        )

        self.assertEqual(user.role, User.Role.ORGANIZER)

    def test_user_can_have_door_staff_role(self):
        user = User.objects.create_user(
            username="staff1",
            email="staff@example.com",
            password="StrongPassword123!",
            role=User.Role.DOOR_STAFF,
        )

        self.assertEqual(user.role, User.Role.DOOR_STAFF)

    def test_email_must_be_unique(self):
        User.objects.create_user(
            username="user1",
            email="duplicate@example.com",
            password="StrongPassword123!",
        )

        with self.assertRaises(IntegrityError), transaction.atomic():
            User.objects.create_user(
                username="user2",
                email="duplicate@example.com",
                password="StrongPassword123!",
            )
