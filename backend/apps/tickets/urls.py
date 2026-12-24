from django.urls import path

from apps.tickets.views import (
    MyTicketListView,
    PurchaseCreateView,
    PurchasePayView,
)

app_name = "tickets"

urlpatterns = [
    path("purchases/", PurchaseCreateView.as_view(), name="purchase-create"),
    path(
        "purchases/<int:purchase_id>/pay/",
        PurchasePayView.as_view(),
        name="purchase-pay",
    ),
    path("tickets/mine/", MyTicketListView.as_view(), name="ticket-mine"),
]
