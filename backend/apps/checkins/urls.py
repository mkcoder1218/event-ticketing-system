from django.urls import path

from apps.checkins.views import CheckInView

app_name = "checkins"

urlpatterns = [
    path("", CheckInView.as_view(), name="checkin-create"),
]
