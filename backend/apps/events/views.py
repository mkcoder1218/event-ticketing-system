from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.events.models import Event
from apps.events.permissions import IsEventOwner, IsOrganizer
from apps.events.serializers import EventSerializer, OrganizerEventSerializer
from apps.events.services.event_service import publish_event


class EventListCreateView(generics.ListCreateAPIView):
    serializer_class = EventSerializer

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [IsAuthenticated(), IsOrganizer()]

    def get_queryset(self):
        return Event.objects.filter(
            status=Event.Status.PUBLISHED
        ).select_related("organizer")


class MyEventListView(generics.ListAPIView):
    serializer_class = OrganizerEventSerializer
    permission_classes = [IsAuthenticated, IsOrganizer]

    def get_queryset(self):
        return (
            Event.objects.filter(organizer=self.request.user)
            .select_related("organizer")
            .annotate(
                tickets_sold=Count("tickets", distinct=True),
                checked_in_count=Count("tickets__checkin", distinct=True),
            )
        )


class EventDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = EventSerializer
    lookup_field = "slug"
    http_method_names = ["get", "patch", "head", "options"]

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [IsAuthenticated(), IsOrganizer(), IsEventOwner()]

    def get_queryset(self):
        base_qs = Event.objects.select_related("organizer")
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            if self.request.user.is_authenticated:
                return base_qs.filter(
                    Q(status=Event.Status.PUBLISHED) | Q(organizer=self.request.user)
                )
            return base_qs.filter(status=Event.Status.PUBLISHED)
        return base_qs


class EventPublishView(APIView):
    permission_classes = [IsAuthenticated, IsOrganizer, IsEventOwner]
    serializer_class = EventSerializer

    def post(self, request, slug):
        event = get_object_or_404(
            Event.objects.select_related("organizer"),
            slug=slug,
        )
        self.check_object_permissions(request, event)

        try:
            published_event = publish_event(event=event)
        except DjangoValidationError as exc:
            if hasattr(exc, "message_dict"):
                payload = exc.message_dict
            else:
                payload = {
                    "detail": exc.messages[0]
                    if len(exc.messages) == 1
                    else exc.messages
                }
            return Response(payload, status=status.HTTP_400_BAD_REQUEST)

        serializer = EventSerializer(published_event, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)
