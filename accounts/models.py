# accounts/models.py

from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from .managers import CustomUserManager


# ───────────────────────────────────────
# ۱) مدل کاربر سفارشی
# ───────────────────────────────────────
class CustomUser(AbstractBaseUser, PermissionsMixin):
    """
    کاربر اصلی — ورود با شماره تماس
    """
    phone = models.CharField(
        max_length=11,
        unique=True,
        verbose_name='شماره تماس',
        help_text='مثال: 09121234567'
    )
    display_name = models.CharField(
        max_length=50,
        verbose_name='نام نمایشی',
        help_text='نام فارسی که در سایت نمایش داده می‌شود'
    )

    # وضعیت حساب
    is_active = models.BooleanField(default=True, verbose_name='فعال')
    is_staff = models.BooleanField(default=False, verbose_name='دسترسی ادمین')
    date_joined = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ عضویت')

    objects = CustomUserManager()

    USERNAME_FIELD = 'phone'           # ← ورود با شماره تماس
    REQUIRED_FIELDS = ['display_name']  # ← نام فارسی هنگام ساخت superuser

    class Meta:
        verbose_name = 'کاربر'
        verbose_name_plural = 'کاربران'

    def __str__(self):
        return f'{self.display_name} ({self.phone})'


# ───────────────────────────────────────
# ۲) پروفایل سلامت (اطلاعات تکمیلی)
# ───────────────────────────────────────
class HealthProfile(models.Model):
    """
    اطلاعات سلامتی — برای شخصی‌سازی محتوا
    """

    GENDER_CHOICES = [
        ('M', 'مرد'),
        ('F', 'زن'),
    ]

    EDUCATION_CHOICES = [
        ('none', 'بی‌سواد'),
        ('elementary', 'ابتدایی'),
        ('middle', 'راهنمایی'),
        ('high', 'دبیرستان'),
        ('diploma', 'دیپلم'),
        ('bachelor', 'لیسانس'),
        ('master', 'فوق لیسانس'),
        ('phd', 'دکتری'),
    ]

    LIVING_CHOICES = [
        ('alone', 'تنها'),
        ('spouse', 'با همسر'),
        ('children', 'با فرزندان'),
        ('nursing', 'سرای سالمندان'),
    ]

    BLOOD_TYPE_CHOICES = [
        ('A+', 'A+'),
        ('A-', 'A-'),
        ('B+', 'B+'),
        ('B-', 'B-'),
        ('AB+', 'AB+'),
        ('AB-', 'AB-'),
        ('O+', 'O+'),
        ('O-', 'O-'),
    ]

    user = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='health_profile',
        verbose_name='کاربر'
    )

    # ── اطلاعات پایه ──
    age = models.PositiveIntegerField(verbose_name='سن')
    gender = models.CharField(
        max_length=1,
        choices=GENDER_CHOICES,
        verbose_name='جنسیت'
    )
    education = models.CharField(
        max_length=15,
        choices=EDUCATION_CHOICES,
        blank=True,
        verbose_name='تحصیلات'
    )
    living_status = models.CharField(
        max_length=15,
        choices=LIVING_CHOICES,
        blank=True,
        verbose_name='وضعیت زندگی'
    )
    blood_type = models.CharField(
        max_length=3,
        choices=BLOOD_TYPE_CHOICES,
        blank=True,
        verbose_name='گروه خونی'
    )

    # ── وضعیت سلامتی ──
    has_alzheimer = models.BooleanField(
        default=False,
        verbose_name='آلزایمر'
    )
    has_mobility_issues = models.BooleanField(
        default=False,
        verbose_name='محدودیت حرکتی'
    )
    has_vision_issues = models.BooleanField(
        default=False,
        verbose_name='مشکل بینایی'
    )
    has_hearing_issues = models.BooleanField(
        default=False,
        verbose_name='مشکل شنوایی'
    )
    has_diabetes = models.BooleanField(
        default=False,
        verbose_name='دیابت'
    )
    has_heart_disease = models.BooleanField(
        default=False,
        verbose_name='بیماری قلبی'
    )
    other_conditions = models.TextField(
        blank=True,
        verbose_name='سایر بیماری‌ها'
    )
    allergies = models.TextField(
        blank=True,
        verbose_name='حساسیت‌های دارویی یا غذایی'
    )
    chronic_diseases = models.TextField(
        blank=True,
        verbose_name='بیماری‌های زمینه‌ای'
    )
    special_conditions = models.TextField(
        blank=True,
        verbose_name='مراقبت‌ها و شرایط ویژه'
    )

    # ── ترجیحات ──
    preferred_font_size = models.CharField(
        max_length=10,
        choices=[('normal', 'عادی'), ('large', 'بزرگ'), ('xlarge', 'خیلی بزرگ')],
        default='large',
        verbose_name='اندازه فونت'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'پروفایل سلامت'
        verbose_name_plural = 'پروفایل‌های سلامت'

    def __str__(self):
        return f'پروفایل {self.user.display_name}'


# ───────────────────────────────────────
# ۳) مخاطب اضطراری
# ───────────────────────────────────────
class EmergencyContact(models.Model):
    """
    اطلاعات مخاطب اضطراری (فرزند، همسر، پرستار)
    """

    RELATION_CHOICES = [
        ('spouse', 'همسر'),
        ('child', 'فرزند'),
        ('nurse', 'پرستار'),
        ('other', 'سایر'),
    ]

    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='emergency_contacts',
        verbose_name='کاربر'
    )
    name = models.CharField(max_length=100, verbose_name='نام')
    phone = models.CharField(max_length=11, verbose_name='شماره تماس')
    relation = models.CharField(
        max_length=10,
        choices=RELATION_CHOICES,
        verbose_name='نسبت'
    )

    class Meta:
        verbose_name = 'مخاطب اضطراری'
        verbose_name_plural = 'مخاطبین اضطراری'

    def __str__(self):
        return f'{self.name} — {self.get_relation_display()}'


class UserEngagementStatus(models.Model):
    """
    آخرین زمان انجام فعالیت‌های کلیدی کاربر
    """

    user = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='engagement_status',
        verbose_name='کاربر'
    )

    mood_logged_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='آخرین ثبت حال روزانه'
    )
    article_read_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='آخرین مطالعه مقاله'
    )
    game_played_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='آخرین بازی'
    )
    gds_completed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='آخرین تکمیل تست GDS'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'وضعیت فعالیت کاربر'
        verbose_name_plural = 'وضعیت فعالیت کاربران'

    def __str__(self):
        return f'وضعیت فعالیت {self.user.display_name}'
