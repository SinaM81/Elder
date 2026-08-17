# accounts/admin.py

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import CustomUser, HealthProfile, EmergencyContact


# ───────────────────────────────────────
# پروفایل سلامت به صورت inline در صفحه کاربر
# ───────────────────────────────────────
class HealthProfileInline(admin.StackedInline):
    model = HealthProfile
    can_delete = False
    verbose_name = 'پروفایل سلامت'
    verbose_name_plural = 'پروفایل سلامت'
    extra = 0


class EmergencyContactInline(admin.TabularInline):
    model = EmergencyContact
    verbose_name = 'مخاطب اضطراری'
    verbose_name_plural = 'مخاطبین اضطراری'
    extra = 0


# ───────────────────────────────────────
# مدیریت کاربران
# ───────────────────────────────────────
@admin.register(CustomUser)
class CustomUserAdmin(BaseUserAdmin):
    list_display = ['phone', 'display_name', 'is_active', 'is_staff', 'date_joined']
    list_filter = ['is_active', 'is_staff', 'date_joined']
    search_fields = ['phone', 'display_name']
    ordering = ['-date_joined']

    fieldsets = (
        ('اطلاعات ورود', {
            'fields': ('phone', 'password')
        }),
        ('اطلاعات شخصی', {
            'fields': ('display_name',)
        }),
        ('دسترسی‌ها', {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
            'classes': ('collapse',),
        }),
        ('تاریخ‌ها', {
            'fields': ('last_login', 'date_joined'),
            'classes': ('collapse',),
        }),
    )

    add_fieldsets = (
        ('اطلاعات کاربر جدید', {
            'classes': ('wide',),
            'fields': ('phone', 'display_name', 'password1', 'password2'),
        }),
    )

    readonly_fields = ['date_joined', 'last_login']
    inlines = [HealthProfileInline, EmergencyContactInline]


# ───────────────────────────────────────
# مدیریت پروفایل سلامت
# ───────────────────────────────────────
@admin.register(HealthProfile)
class HealthProfileAdmin(admin.ModelAdmin):
    list_display = [
        'user', 'age', 'gender', 'has_alzheimer',
        'has_mobility_issues', 'preferred_font_size'
    ]
    list_filter = [
        'gender', 'has_alzheimer', 'has_mobility_issues',
        'has_vision_issues', 'has_hearing_issues',
        'has_diabetes', 'has_heart_disease',
        'preferred_font_size', 'living_status'
    ]
    search_fields = ['user__phone', 'user__display_name']
    readonly_fields = ['created_at', 'updated_at']

    fieldsets = (
        ('کاربر', {
            'fields': ('user',)
        }),
        ('اطلاعات پایه', {
            'fields': (
                'age',
                'gender',
                'education',
                'living_status',
                'blood_type',
            )
        }),
        ('وضعیت سلامت', {
            'fields': (
                'has_alzheimer',
                'has_mobility_issues',
                'has_vision_issues',
                'has_hearing_issues',
                'has_diabetes',
                'has_heart_disease',
                'other_conditions',
                'allergies',
                'chronic_diseases',
                'special_conditions',
            )
        }),
        ('تنظیمات نمایش', {
            'fields': ('preferred_font_size',)
        }),
        ('تاریخ‌ها', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


# ───────────────────────────────────────
# مدیریت مخاطبین اضطراری
# ───────────────────────────────────────
@admin.register(EmergencyContact)
class EmergencyContactAdmin(admin.ModelAdmin):
    list_display = ['user', 'name', 'phone', 'relation']
    list_filter = ['relation']
    search_fields = ['name', 'phone', 'user__phone', 'user__display_name']
