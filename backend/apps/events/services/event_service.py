from django.core.exceptions import ValidationError
from django.db import transaction
from django.utils import timezone

from apps.events.models import Event


def create_event(*, organizer, validated_data: dict) -> Event:
    """Create a new draft event owned by the given organizer."""
    event_data = dict(validated_data)
    event_data.pop("organizer", None)
    event_data.pop("status", None)
    event_data.pop("published_at", None)

    return Event.objects.create(
        organizer=organizer,
        status=Event.Status.DRAFT,
        published_at=None,
        **event_data,
    )


def update_event(*, event: Event, validated_data: dict) -> Event:
    """Update editable fields on an existing event without altering protected fields."""
    if event.status == Event.Status.CANCELLED:
        raise ValidationError({"status": "Cancelled events cannot be edited."})

    # Published events remain editable for now; ticket-related restrictions will be added with Tickets.
    protected_fields = {"organizer", "status", "published_at"}
    update_fields = []

    for field, value in validated_data.items():
        if field in protected_fields:
            continue
        setattr(event, field, value)
        update_fields.append(field)

    if update_fields:
        update_fields.append("updated_at")
        event.save(update_fields=update_fields)

    return event


def _validate_event_publishable(event: Event) -> None:
    """Verify an event meets all requirements to be published."""
    if event.status != Event.Status.DRAFT:
        raise ValidationError("Only draft events can be published.")

    required_text_fields = {
        "title": "Title is required to publish an event.",
        "slug": "Slug is required to publish an event.",
        "description": "Description is required to publish an event.",
        "venue_name": "Venue name is required to publish an event.",
        "venue_address": "Venue address is required to publish an event.",
        "currency": "Currency is required to publish an event.",
    }
    errors = {}
    for field, message in required_text_fields.items():
        value = getattr(event, field, None)
        if not isinstance(value, str) or not value.strip():
            errors[field] = message

    if event.starts_at is None:
        errors["starts_at"] = "Start date is required to publish an event."
    if event.ends_at is None:
        errors["ends_at"] = "End date is required to publish an event."
    if event.starts_at and event.ends_at and event.ends_at <= event.starts_at:
        errors["ends_at"] = "End date must be later than start date."

    if event.ticket_price is None or event.ticket_price < 0:
        errors["ticket_price"] = "Ticket price cannot be negative."
    if event.ticket_quantity is None or event.ticket_quantity <= 0:
        errors["ticket_quantity"] = "Ticket quantity must be greater than zero."

    if errors:
        raise ValidationError(errors)


@transaction.atomic
def publish_event(*, event: Event) -> Event:
    """Publish a valid draft event with row-level locking and record its publication timestamp."""
    locked_event = (
        Event.objects.select_for_update()
        .select_related("organizer")
        .get(pk=event.pk)
    )
    _validate_event_publishable(locked_event)

    locked_event.status = Event.Status.PUBLISHED
    locked_event.published_at = timezone.now()
    locked_event.save(update_fields=["status", "published_at", "updated_at"])
    return locked_event
