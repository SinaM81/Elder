# accounts/urls.py

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

app_name = 'accounts'

urlpatterns = [
    # احراز هویت
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),

    # پروفایل
    path('profile/', views.UserProfileView.as_view(), name='profile'),
    path('health-profile/', views.HealthProfileView.as_view(), name='health-profile'),

    # مخاطبین اضطراری
    path('emergency-contacts/', views.EmergencyContactListCreateView.as_view(), name='emergency-list'),
    path('emergency-contacts/<int:pk>/', views.EmergencyContactDetailView.as_view(), name='emergency-detail'),
]
