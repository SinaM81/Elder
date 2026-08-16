# accounts/views.py
from django.utils import timezone

from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated


from .services import calculate_engagement_status
from .models import CustomUser, HealthProfile, EmergencyContact,UserEngagementStatus
from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserProfileSerializer,
    HealthProfileSerializer,
    EmergencyContactSerializer,
    CurrentUserSerializer,
)



# ───────────────────────────────────────
# ۱) ثبت‌نام — POST /api/accounts/register/
# ───────────────────────────────────────
class RegisterView(APIView):
    """
    ثبت‌نام کاربر جدید + دریافت توکن JWT
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # ساخت توکن JWT
        refresh = RefreshToken.for_user(user)

        return Response({
            'message': 'ثبت‌نام با موفقیت انجام شد',
            'user': {
                'id': user.id,
                'phone': user.phone,
                'display_name': user.display_name,
            },
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


# ───────────────────────────────────────
# ۲) ورود — POST /api/accounts/login/
# ───────────────────────────────────────
class LoginView(APIView):
    """
    ورود با شماره تماس و رمز عبور + دریافت توکن JWT
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']

        refresh = RefreshToken.for_user(user)

        return Response({
            'message': f'خوش آمدید {user.display_name}',
            'user': {
                'id': user.id,
                'phone': user.phone,
                'display_name': user.display_name,
            },
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })


# ───────────────────────────────────────
# ۳) خروج — POST /api/accounts/logout/
# ───────────────────────────────────────
class LogoutView(APIView):
    """
    خروج — بلاک کردن refresh token
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'با موفقیت خارج شدید'})
        except Exception:
            return Response(
                {'error': 'توکن نامعتبر است'},
                status=status.HTTP_400_BAD_REQUEST
            )


# ───────────────────────────────────────
# ۴) پروفایل کاربر — GET/PUT /api/accounts/profile/
# ───────────────────────────────────────
class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    مشاهده و ویرایش نام نمایشی
    """
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


# ───────────────────────────────────────
# ۵) پروفایل سلامت — GET/PUT/POST /api/accounts/health-profile/
# ───────────────────────────────────────
class HealthProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        try:
            profile = request.user.health_profile
        except HealthProfile.DoesNotExist:
            return Response(
                {'message': 'پروفایل سلامت هنوز ثبت نشده'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = HealthProfileSerializer(profile)
        return Response(serializer.data)

    def post(self, request):
        """
        ساخت یا به‌روزرسانی پروفایل سلامت
        """

        try:
            profile = request.user.health_profile
            created = False
        except HealthProfile.DoesNotExist:
            profile = None
            created = True

        serializer = HealthProfileSerializer(
            instance=profile,
            data=request.data,
            partial=not created
        )

        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)

        return Response(
            serializer.data,
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            )
        )

    def put(self, request):
        """
        به‌روزرسانی پروفایل سلامت
        """

        try:
            profile = request.user.health_profile
        except HealthProfile.DoesNotExist:
            return Response(
                {'error': 'ابتدا پروفایل سلامت بسازید'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = HealthProfileSerializer(
            instance=profile,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)
    

# ───────────────────────────────────────
# ۶) مخاطبین اضطراری — CRUD /api/accounts/emergency-contacts/
# ───────────────────────────────────────
class EmergencyContactListCreateView(generics.ListCreateAPIView):
    """
    لیست و ساخت مخاطب اضطراری
    """
    serializer_class = EmergencyContactSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return EmergencyContact.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class EmergencyContactDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    مشاهده / ویرایش / حذف یک مخاطب اضطراری
    """
    serializer_class = EmergencyContactSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return EmergencyContact.objects.filter(user=self.request.user)

class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            'id': user.id,
            'phone': user.phone,
            'display_name': user.display_name,
            'has_health_profile': hasattr(user, 'health_profile'),
            'has_emergency_contact': hasattr(user, 'emergency_contact'),
        })
        
class ProfileDetailsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        try:
            health_profile = user.health_profile
            health_data = HealthProfileSerializer(health_profile).data
        except HealthProfile.DoesNotExist:
            health_data = None

        emergency_contacts = EmergencyContact.objects.filter(user=user)
        emergency_data = EmergencyContactSerializer(
            emergency_contacts,
            many=True
        ).data

        return Response({
            'user': {
                'id': user.id,
                'phone': user.phone,
                'display_name': user.display_name,
            },
            'health_profile': health_data,
            'emergency_contacts': emergency_data,
            'emergency_contact': emergency_data[0] if emergency_data else None,
        })
class UserActivityStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        status_obj, _ = UserEngagementStatus.objects.get_or_create(
            user=request.user
        )

        data = calculate_engagement_status(status_obj)

        return Response(
            data,
            status=status.HTTP_200_OK,
        )


class MarkActivityDoneView(APIView):
    """
    ثبت دستی انجام یک فعالیت توسط کاربر
    """
    permission_classes = [IsAuthenticated]

    ACTIVITY_FIELDS = {
        'mood': 'mood_logged_at',
        'article': 'article_read_at',
        'game': 'game_played_at',
        'gds': 'gds_completed_at',
    }

    def post(self, request):
        activity_type = request.data.get('activity_type')
        field_name = self.ACTIVITY_FIELDS.get(activity_type)

        if field_name is None:
            return Response(
                {
                    'error': 'نوع فعالیت نامعتبر است',
                    'valid_activities': list(self.ACTIVITY_FIELDS.keys()),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        status_obj, _ = UserEngagementStatus.objects.get_or_create(
            user=request.user
        )

        setattr(status_obj, field_name, timezone.now())

        status_obj.save(
            update_fields=[
                field_name,
                'updated_at',
            ]
        )

        new_status = calculate_engagement_status(status_obj)

        return Response(
            new_status,
            status=status.HTTP_200_OK,
        )
