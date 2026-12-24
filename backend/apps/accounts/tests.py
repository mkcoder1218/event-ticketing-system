
from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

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


class AuthAPITests(APITestCase):
    def setUp(self):
        self.register_url = reverse("accounts:register")
        self.login_url = reverse("accounts:login")
        self.refresh_url = reverse("accounts:token-refresh")

    def _valid_register_payload(self, **overrides):
        payload = {
            "username": "new_attendee",
            "email": "new_attendee@example.com",
            "first_name": "Abebe",
            "last_name": "Kebede",
            "password": "StrongPassword123!",
            "password_confirm": "StrongPassword123!",
        }
        payload.update(overrides)
        return payload

    def test_anonymous_can_register_attendee_with_hashed_password(self):
        response = self.client.post(
            self.register_url,
            data=self._valid_register_payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["username"], "new_attendee")
        self.assertEqual(response.data["email"], "new_attendee@example.com")
        self.assertEqual(response.data["first_name"], "Abebe")
        self.assertEqual(response.data["last_name"], "Kebede")
        self.assertEqual(response.data["role"], User.Role.ATTENDEE)
        self.assertNotIn("password", response.data)
        self.assertNotIn("password_confirm", response.data)

        user = User.objects.get(username="new_attendee")
        self.assertEqual(user.role, User.Role.ATTENDEE)
        self.assertNotEqual(user.password, "StrongPassword123!")
        self.assertTrue(user.check_password("StrongPassword123!"))

    def test_registration_rejects_password_mismatch(self):
        response = self.client.post(
            self.register_url,
            data=self._valid_register_payload(
                password_confirm="DifferentPassword123!",
            ),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password_confirm", response.data)
        self.assertFalse(User.objects.filter(username="new_attendee").exists())

    def test_registration_rejects_weak_password(self):
        for weak_password in ("12345", "password123", "new_attendee123"):
            response = self.client.post(
                self.register_url,
                data=self._valid_register_payload(
                    password=weak_password,
                    password_confirm=weak_password,
                ),
                format="json",
            )
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
            self.assertIn("password", response.data)

    def test_registration_rejects_duplicate_email_and_username(self):
        User.objects.create_user(
            username="existing_user",
            email="existing@example.com",
            password="StrongPassword123!",
        )

        dup_email_resp = self.client.post(
            self.register_url,
            data=self._valid_register_payload(
                username="other_user",
                email="EXISTING@example.com",
            ),
            format="json",
        )
        self.assertEqual(dup_email_resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("email", dup_email_resp.data)

        dup_username_resp = self.client.post(
            self.register_url,
            data=self._valid_register_payload(
                username="existing_user",
                email="unique@example.com",
            ),
            format="json",
        )
        self.assertEqual(
            dup_username_resp.status_code, status.HTTP_400_BAD_REQUEST
        )
        self.assertIn("username", dup_username_resp.data)

    def test_registration_ignores_privileged_role_assignment(self):
        for idx, attempted_role in enumerate(
            (User.Role.ORGANIZER, User.Role.DOOR_STAFF)
        ):
            username = f"unprivileged_{idx}"
            response = self.client.post(
                self.register_url,
                data=self._valid_register_payload(
                    username=username,
                    email=f"{username}@example.com",
                    role=attempted_role,
                ),
                format="json",
            )

            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
            self.assertEqual(response.data["role"], User.Role.ATTENDEE)
            user = User.objects.get(username=username)
            self.assertEqual(user.role, User.Role.ATTENDEE)

    def test_anonymous_can_login_and_refresh_jwt_tokens(self):
        User.objects.create_user(
            username="jwt_user",
            email="jwt_user@example.com",
            password="StrongPassword123!",
        )

        login_resp = self.client.post(
            self.login_url,
            data={
                "username": "jwt_user",
                "password": "StrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        self.assertIn("access", login_resp.data)
        self.assertIn("refresh", login_resp.data)

        refresh_resp = self.client.post(
            self.refresh_url,
            data={"refresh": login_resp.data["refresh"]},
            format="json",
        )
        self.assertEqual(refresh_resp.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresh_resp.data)

    def test_login_rejects_invalid_credentials(self):
        User.objects.create_user(
            username="jwt_user2",
            email="jwt_user2@example.com",
            password="StrongPassword123!",
        )

        response = self.client.post(
            self.login_url,
            data={
                "username": "jwt_user2",
                "password": "WrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
