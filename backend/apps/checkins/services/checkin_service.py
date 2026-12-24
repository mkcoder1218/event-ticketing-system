import uuid

from django.contrib.auth import get_user_model
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import IntegrityError, transaction

from apps.checkins.models import CheckIn
from apps.tickets.models import Ticket

User = get_user_model()


class TicketNotFoundError(Exception):
    """Raised when a ticket with the given code does not exist."""


class TicketAlreadyCheckedInError(Exception):
    """Raised when a ticket has already been checked in."""


_CHECKIN_TICKET_UNIQUE_CONSTRAINT = "checkins_checkin_ticket_id_key"


def _is_ticket_unique_violation(exc: IntegrityError) -> bool:
    diag = getattr(exc.__cause__, "diag", None)
    return (
        getattr(diag, "constraint_name", None)
        == _CHECKIN_TICKET_UNIQUE_CONSTRAINT
    )


def _parse_ticket_uuid(ticket_code) -> uuid.UUID:
    if isinstance(ticket_code, uuid.UUID):
        return ticket_code
    if isinstance(ticket_code, str):
        try:
            return uuid.UUID(ticket_code.strip())
        except (ValueError, TypeError) as exc:
            raise ValidationError(
                {"ticket_code": "Invalid ticket code."}
            ) from exc
    raise ValidationError({"ticket_code": "Invalid ticket code."})


def check_in_ticket(*, staff, ticket_code) -> CheckIn:
    """Validate and record a single admission check-in for a ticket."""
    if (
        staff is None
        or not getattr(staff, "is_authenticated", False)
        or getattr(staff, "role", None) != User.Role.DOOR_STAFF
    ):
        raise PermissionDenied("Only door staff can perform check-ins.")

    parsed_code = _parse_ticket_uuid(ticket_code)

    try:
        with transaction.atomic():
            try:
                ticket = (
                    Ticket.objects.select_for_update()
                    .select_related("event", "attendee")
                    .get(code=parsed_code)
                )
            except Ticket.DoesNotExist as exc:
                raise TicketNotFoundError("Ticket not found.") from exc

            if CheckIn.objects.filter(ticket=ticket).exists():
                raise TicketAlreadyCheckedInError(
                    "Ticket has already been checked in."
                )

            return CheckIn.objects.create(
                ticket=ticket,
                checked_in_by=staff,
            )
    except IntegrityError as exc:
        if _is_ticket_unique_violation(exc):
            raise TicketAlreadyCheckedInError(
                "Ticket has already been checked in."
            ) from exc
        raise
