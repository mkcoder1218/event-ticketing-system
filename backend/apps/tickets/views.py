from django.core.exceptions import (
    PermissionDenied as DjangoPermissionDenied,
    ValidationError as DjangoValidationError,
)
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.tickets.models import Ticket
from apps.tickets.permissions import IsAttendee
from apps.tickets.serializers import (
    PaymentAttemptSerializer,
    PaymentProcessSerializer,
    PurchaseCreateSerializer,
    PurchaseSerializer,
    TicketSerializer,
)
from apps.tickets.services.payment_service import process_simulated_payment
from apps.tickets.services.purchase_service import create_purchase


def _validation_error_payload(exc: DjangoValidationError):
    if hasattr(exc, "message_dict"):
        return exc.message_dict
    return {"detail": exc.messages[0] if len(exc.messages) == 1 else exc.messages}


class PurchaseCreateView(APIView):
    permission_classes = [IsAuthenticated, IsAttendee]
    serializer_class = PurchaseCreateSerializer

    def post(self, request):
        serializer = PurchaseCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            purchase = create_purchase(
                attendee=request.user,
                event_id=serializer.validated_data["event_id"],
                quantity=serializer.validated_data["quantity"],
            )
        except DjangoPermissionDenied as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_403_FORBIDDEN,
            )
        except DjangoValidationError as exc:
            return Response(
                _validation_error_payload(exc),
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            PurchaseSerializer(purchase).data,
            status=status.HTTP_201_CREATED,
        )


class PurchasePayView(APIView):
    permission_classes = [IsAuthenticated, IsAttendee]
    serializer_class = PaymentProcessSerializer

    def post(self, request, purchase_id):
        serializer = PaymentProcessSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            attempt = process_simulated_payment(
                attendee=request.user,
                purchase_id=purchase_id,
                outcome=serializer.validated_data["outcome"],
            )
        except DjangoPermissionDenied:
            return Response(
                {"detail": "Purchase not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        except DjangoValidationError as exc:
            payload = _validation_error_payload(exc)
            if isinstance(payload, dict) and "purchase" in payload:
                return Response(
                    {"detail": "Purchase not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            return Response(payload, status=status.HTTP_400_BAD_REQUEST)

        return Response(
            PaymentAttemptSerializer(attempt).data,
            status=status.HTTP_200_OK,
        )


class MyTicketListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated, IsAttendee]
    serializer_class = TicketSerializer

    def get_queryset(self):
        return (
            Ticket.objects.filter(attendee=self.request.user)
            .select_related("event", "checkin")
        )
