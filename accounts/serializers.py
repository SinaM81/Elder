# accounts/serializers.py

from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import CustomUser, HealthProfile, EmergencyContact


def validate_iranian_mobile(value):
    value = value.strip()
    if not value.startswith('09') or len(value) != 11 or not value.isdigit():
        raise serializers.ValidationError(
            'شماره تماس معتبر نیست (مثال: 09121234567)'
        )
    return value


# ───────────────────────────────────────
# ثبت‌نام
# ───────────────────────────────────────
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        max_length=128,
        trim_whitespace=False,
        style={'input_type': 'password'},
    )
    password_confirm = serializers.CharField(
        write_only=True,
        max_length=128,
        trim_whitespace=False,
        style={'input_type': 'password'}
    )

    class Meta:
        model = CustomUser
        fields = ['phone', 'display_name', 'password', 'password_confirm']

    def validate_phone(self, value):
        """بررسی فرمت شماره تماس ایرانی"""
        return validate_iranian_mobile(value)

    def validate(self, data):
        """بررسی تطابق و قدرت رمز عبور با validatorهای استاندارد Django."""
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({
                'password_confirm': 'رمز عبور و تکرار آن یکسان نیستند'
            })

        prospective_user = CustomUser(
            phone=data['phone'],
            display_name=data['display_name'],
        )

        try:
            validate_password(
                password=data['password'],
                user=prospective_user,
            )
        except DjangoValidationError as error:
            raise serializers.ValidationError({
                'password': list(error.messages),
            }) from error

        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        return CustomUser.objects.create_user(**validated_data)


# ───────────────────────────────────────
# ورود
# ───────────────────────────────────────
class LoginSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=11)
    password = serializers.CharField(
        write_only=True,
        max_length=128,
        trim_whitespace=False,
    )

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
        extra_kwargs = {
            'age': {
                'min_value': 1,
                'max_value': 120,
                'error_messages': {
                    'min_value': 'سن باید حداقل ۱ سال باشد.',
                    'max_value': 'سن نمی‌تواند بیشتر از ۱۲۰ سال باشد.',
                },
            },
        }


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

    def validate_phone(self, value):
        return validate_iranian_mobile(value)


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
        return hasattr(obj, 'health_profile')

    def get_has_emergency_contact(self, obj):
        return obj.emergency_contacts.exists()
