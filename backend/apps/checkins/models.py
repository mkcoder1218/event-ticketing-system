from django.conf import settings
from django.db import models


class CheckIn(models.Model):
    ticket = models.OneToOneField(
        "tickets.Ticket",
        on_delete=models.PROTECT,
        related_name="checkin",
    )
    checked_in_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="performed_checkins",
    )
    checked_in_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-checked_in_at"]

    def __str__(self):
        return f"CheckIn for {self.ticket} by {self.checked_in_by}"
