from rest_framework.permissions import BasePermission


class IsOrganizer(BasePermission):
    """Allow access only to authenticated users with the Organizer role."""

    message = "Only organizers can perform this action."

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and getattr(user, "role", None) == "organizer"
        )


class IsEventOwner(BasePermission):
    """Allow access only to the organizer who owns the event."""

    message = "You do not have permission to modify this event."

    def has_object_permission(self, request, view, obj):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and obj.organizer_id == user.id
        )
