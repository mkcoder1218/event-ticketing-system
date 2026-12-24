from django.contrib.auth import get_user_model
from rest_framework.permissions import BasePermission

User = get_user_model()


class IsDoorStaff(BasePermission):
    """Allow access only to authenticated users with the Door Staff role."""

    message = "Only door staff can perform this action."

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and getattr(user, "role", None) == User.Role.DOOR_STAFF
        )
