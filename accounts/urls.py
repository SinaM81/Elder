# accounts/urls.py

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    CurrentUserView,
    UserProfileView,
    HealthProfileView,
    ProfileDetailsView,
    EmergencyContactListCreateView,
    EmergencyContactDetailView,
    UserActivityStatusView,
)


app_name = 'accounts'

urlpatterns = [
    # احراز هویت
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path(
        'token/refresh/',
        TokenRefreshView.as_view(),
        name='token-refresh',
    ),
    path('me/', CurrentUserView.as_view(), name='current-user'),

    # پروفایل
    path('profile/', UserProfileView.as_view(), name='profile'),
    path(
        'health-profile/',
        HealthProfileView.as_view(),
        name='health-profile',
    ),
    path('profile-details/', ProfileDetailsView.as_view(), name='profile-details'),


    # مخاطبین اضطراری
    path(
        'emergency-contacts/',
        EmergencyContactListCreateView.as_view(),
        name='emergency-list',
    ),
    path(
        'emergency-contacts/<int:pk>/',
        EmergencyContactDetailView.as_view(),
        name='emergency-detail',
    ),
    path(
        'activity/status/',
        UserActivityStatusView.as_view(),
        name='activity-status',
    ),
    # Legacy alias; keep temporarily for older clients.
    path(
        'activity-status/',
        UserActivityStatusView.as_view(),
        name='legacy-activity-status',
    ),
]
