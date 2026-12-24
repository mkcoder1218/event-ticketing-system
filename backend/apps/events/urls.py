from django.urls import path

from apps.events.views import (
    EventDetailView,
    EventListCreateView,
    EventPublishView,
    MyEventListView,
)

app_name = "events"

urlpatterns = [
    path("", EventListCreateView.as_view(), name="event-list-create"),
    path("mine/", MyEventListView.as_view(), name="event-mine"),
    path("<slug:slug>/publish/", EventPublishView.as_view(), name="event-publish"),
    path("<slug:slug>/", EventDetailView.as_view(), name="event-detail"),
]
