# accounts/serializers.py

from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import CustomUser, HealthProfile, EmergencyContact


# ───────────────────────────────────────
# ثبت‌نام
# ───────────────────────────────────────
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=6,
        style={'input_type': 'password'},
        error_messages={'min_length': 'رمز عبور باید حداقل ۶ کاراکتر باشد'}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    class Meta:
        model = CustomUser
        fields = ['phone', 'display_name', 'password', 'password_confirm']

    def validate_phone(self, value):
        """بررسی فرمت شماره تماس ایرانی"""
        if not value.startswith('09') or len(value) != 11 or not value.isdigit():
            raise serializers.ValidationError('شماره تماس معتبر نیست (مثال: 09121234567)')
        return value

    def validate(self, data):
        """بررسی تطابق رمز عبور"""
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'رمز عبور و تکرار آن یکسان نیستند'})
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        return CustomUser.objects.create_user(**validated_data)


# ───────────────────────────────────────
# ورود
# ───────────────────────────────────────
class LoginSerializer(serializers.Serializer):
    phone = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(username=data['phone'], password=data['password'])
        if not user:
            raise serializers.ValidationError('شماره تماس یا رمز عبور اشتباه است')
        if not user.is_active:
            raise serializers.ValidationError('حساب کاربری غیرفعال شده است')
        data['user'] = user
        return data


# ───────────────────────────────────────
# پروفایل کاربر (نمایش / ویرایش)
# ───────────────────────────────────────
class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'phone', 'display_name', 'date_joined']
        read_only_fields = ['id', 'phone', 'date_joined']


# ───────────────────────────────────────
# پروفایل سلامت
# ───────────────────────────────────────
class HealthProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = HealthProfile
        exclude = ['user']
        read_only_fields = ['id', 'created_at', 'updated_at']


# ───────────────────────────────────────
# مخاطب اضطراری
# ───────────────────────────────────────
class EmergencyContactSerializer(serializers.ModelSerializer):
    relation_display = serializers.CharField(
        source='get_relation_display',
        read_only=True
    )

    class Meta:
        model = EmergencyContact
        exclude = ['user']
        read_only_fields = ['id']

class CurrentUserSerializer(serializers.ModelSerializer):
    has_health_profile = serializers.SerializerMethodField()
    has_emergency_contact = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            'id',
            'phone',
            'display_name',
            'date_joined',
            'has_health_profile',
            'has_emergency_contact',
        ]

    def get_has_health_profile(self, obj):
        return hasattr(obj, 'healthprofile')

    def get_has_emergency_contact(self, obj):
        return obj.emergencycontact_set.exists()
