from django.urls import path

from apps.accounts.views import (
    CurrentUserView,
    LoginView,
    RefreshTokenView,
    RegisterView,
)

app_name = "accounts"

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("token/refresh/", RefreshTokenView.as_view(), name="token-refresh"),
    path("me/", CurrentUserView.as_view(), name="me"),
]
