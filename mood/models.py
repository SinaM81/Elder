from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class MoodEntry(models.Model):
    """ثبت حال و حوصله روزانه"""

    MOOD_CHOICES = [
        (1, 'خیلی بد 😢'),
        (2, 'بد 😟'),
        (3, 'معمولی 😐'),
        (4, 'خوب 😊'),
        (5, 'عالی 😄'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mood_entries',
        verbose_name='کاربر'
    )
    mood_score = models.IntegerField(
        choices=MOOD_CHOICES,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        verbose_name='امتیاز حال'
    )
    note = models.TextField(
        blank=True,
        null=True,
        verbose_name='یادداشت',
        help_text='توضیح کوتاه درباره احساست'
    )
    activities = models.ManyToManyField(
        'Activity',
        blank=True,
        related_name='mood_entries',
        verbose_name='فعالیت‌ها'
    )
    sleep_quality = models.IntegerField(
        choices=[
            (1, 'خیلی بد'),
            (2, 'بد'),
            (3, 'معمولی'),
            (4, 'خوب'),
            (5, 'عالی'),
        ],
        blank=True,
        null=True,
        verbose_name='کیفیت خواب'
    )
    energy_level = models.IntegerField(
        choices=[
            (1, 'خیلی کم'),
            (2, 'کم'),
            (3, 'متوسط'),
            (4, 'زیاد'),
            (5, 'خیلی زیاد'),
        ],
        blank=True,
        null=True,
        verbose_name='سطح انرژی'
    )
    anxiety_level = models.IntegerField(
        choices=[
            (1, 'بدون اضطراب'),
            (2, 'کم'),
            (3, 'متوسط'),
            (4, 'زیاد'),
            (5, 'خیلی زیاد'),
        ],
        blank=True,
        null=True,
        verbose_name='سطح اضطراب'
    )
    date = models.DateField(
        verbose_name='تاریخ'
    )
    time = models.TimeField(
        auto_now_add=True,
        verbose_name='ساعت ثبت'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'ثبت حال روزانه'
        verbose_name_plural = 'ثبت‌های حال روزانه'
        ordering = ['-date', '-time']
        # هر کاربر در هر روز فقط یک ثبت
        unique_together = ['user', 'date']

    def __str__(self):
        return f"{self.user.display_name} - {self.date} - {self.get_mood_score_display()}"


class Activity(models.Model):
    """فعالیت‌هایی که روی حال تأثیر می‌گذارند"""

    CATEGORY_CHOICES = [
        ('exercise', 'ورزش'),
        ('social', 'اجتماعی'),
        ('hobby', 'سرگرمی'),
        ('health', 'سلامت'),
        ('spiritual', 'معنوی'),
        ('daily', 'روزمره'),
    ]

    name = models.CharField(max_length=100, verbose_name='نام فعالیت')
    icon = models.CharField(
        max_length=50,
        blank=True,
        verbose_name='آیکون',
        help_text='نام آیکون React (مثلاً FaWalking)'
    )
    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        verbose_name='دسته‌بندی'
    )
    is_default = models.BooleanField(
        default=False,
        verbose_name='پیش‌فرض',
        help_text='آیا برای همه کاربران نمایش داده شود؟'
    )

    class Meta:
        verbose_name = 'فعالیت'
        verbose_name_plural = 'فعالیت‌ها'
        ordering = ['category', 'name']

    def __str__(self):
        return f"{self.name} ({self.get_category_display()})"


class ThoughtRecord(models.Model):
    """ردیابی افکار - تکنیک CBT"""

    THINKING_TRAPS = [
        ('catastrophizing', 'فاجعه‌سازی'),
        ('black_white', 'سیاه و سفید دیدن'),
        ('mind_reading', 'ذهن‌خوانی'),
        ('fortune_telling', 'پیش‌گویی منفی'),
        ('overgeneralization', 'تعمیم بیش از حد'),
        ('personalization', 'شخصی‌سازی'),
        ('should_statements', 'بایدها و نبایدها'),
        ('emotional_reasoning', 'استدلال احساسی'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='thought_records',
        verbose_name='کاربر'
    )
    situation = models.TextField(
        verbose_name='موقعیت',
        help_text='چه اتفاقی افتاد؟'
    )
    automatic_thought = models.TextField(
        verbose_name='فکر خودکار',
        help_text='اولین فکری که به ذهنت رسید چی بود؟'
    )
    emotion = models.CharField(
        max_length=100,
        verbose_name='احساس',
        help_text='چه احساسی داشتی؟'
    )
    emotion_intensity = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        verbose_name='شدت احساس',
        help_text='از ۱ تا ۱۰'
    )
    thinking_trap = models.CharField(
        max_length=30,
        choices=THINKING_TRAPS,
        blank=True,
        null=True,
        verbose_name='تله فکری'
    )
    balanced_thought = models.TextField(
        blank=True,
        null=True,
        verbose_name='فکر متعادل',
        help_text='یک فکر واقع‌بینانه‌تر چی میتونه باشه؟'
    )
    new_emotion_intensity = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        blank=True,
        null=True,
        verbose_name='شدت احساس جدید',
        help_text='بعد از فکر متعادل، شدت احساست چقدره؟'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'ثبت فکر'
        verbose_name_plural = 'ثبت افکار'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.display_name} - {self.emotion} - {self.created_at.strftime('%Y-%m-%d')}"


class WeeklySummary(models.Model):
    """خلاصه هفتگی خودکار"""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='weekly_summaries',
        verbose_name='کاربر'
    )
    week_start = models.DateField(verbose_name='شروع هفته')
    week_end = models.DateField(verbose_name='پایان هفته')
    avg_mood = models.FloatField(verbose_name='میانگین حال')
    avg_sleep = models.FloatField(blank=True, null=True, verbose_name='میانگین خواب')
    avg_energy = models.FloatField(blank=True, null=True, verbose_name='میانگین انرژی')
    avg_anxiety = models.FloatField(blank=True, null=True, verbose_name='میانگین اضطراب')
    total_entries = models.IntegerField(verbose_name='تعداد ثبت‌ها')
    most_common_activity = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name='پرتکرارترین فعالیت'
    )
    mood_trend = models.CharField(
        max_length=20,
        choices=[
            ('improving', 'رو به بهبود'),
            ('stable', 'ثابت'),
            ('declining', 'رو به کاهش'),
        ],
        blank=True,
        null=True,
        verbose_name='روند حال'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'خلاصه هفتگی'
        verbose_name_plural = 'خلاصه‌های هفتگی'
        ordering = ['-week_start']
        unique_together = ['user', 'week_start']

    def __str__(self):
        return f"{self.user.display_name} - هفته {self.week_start}"
