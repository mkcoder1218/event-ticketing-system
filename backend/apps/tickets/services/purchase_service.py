from django.contrib.auth import get_user_model
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import transaction

from apps.events.models import Event
from apps.tickets.models import Purchase, Ticket

User = get_user_model()


def create_purchase(*, attendee, event_id: int, quantity: int) -> Purchase:
    """Create a pending purchase for a published event after checking capacity."""
    if (
        attendee is None
        or not getattr(attendee, "is_authenticated", False)
        or getattr(attendee, "role", None) != User.Role.ATTENDEE
    ):
        raise PermissionDenied("Only attendees can purchase tickets.")

    if isinstance(quantity, bool) or not isinstance(quantity, int) or quantity <= 0:
        raise ValidationError(
            {"quantity": "Quantity must be a positive integer."}
        )

    with transaction.atomic():
        try:
            event = Event.objects.select_for_update().get(pk=event_id)
        except Event.DoesNotExist as exc:
            raise ValidationError({"event": "Event does not exist."}) from exc

        if event.status != Event.Status.PUBLISHED:
            raise ValidationError(
                {"event": "Tickets can only be purchased for published events."}
            )

        sold_tickets = Ticket.objects.filter(event=event).count()
        available_tickets = event.ticket_quantity - sold_tickets
        if quantity > available_tickets:
            raise ValidationError(
                {
                    "quantity": (
                        "Requested quantity exceeds available ticket inventory."
                    )
                }
            )

        return Purchase.objects.create(
            attendee=attendee,
            event=event,
            quantity=quantity,
            unit_price=event.ticket_price,
            status=Purchase.Status.PENDING,
        )
