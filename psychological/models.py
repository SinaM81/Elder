from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class PsychologicalTest(models.Model):
    """تست روانشناسی (مثل GDS-15)"""
    
    title = models.CharField(max_length=200, verbose_name='عنوان تست')
    slug = models.SlugField(unique=True, allow_unicode=True, verbose_name='اسلاگ')
    description = models.TextField(verbose_name='توضیحات تست')
    instruction = models.TextField(
        verbose_name='دستورالعمل',
        help_text='راهنمای پاسخ‌دهی به تست'
    )
    icon = models.CharField(
        max_length=50,
        blank=True,
        verbose_name='آیکون',
        help_text='نام آیکون React'
    )
    duration_minutes = models.PositiveIntegerField(
        default=5,
        verbose_name='مدت زمان تقریبی (دقیقه)'
    )
    is_active = models.BooleanField(default=True, verbose_name='فعال')
    order = models.IntegerField(default=0, verbose_name='ترتیب نمایش')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'تست روانشناسی'
        verbose_name_plural = 'تست‌های روانشناسی'
        ordering = ['order', 'title']

    def __str__(self):
        return self.title

    @property
    def questions_count(self):
        return self.questions.count()


class Question(models.Model):
    """سوال تست"""
    
    POLARITY_CHOICES = [
        ('positive', 'مثبت'),
        ('negative', 'منفی'),
    ]

    test = models.ForeignKey(
        PsychologicalTest,
        on_delete=models.CASCADE,
        related_name='questions',
        verbose_name='تست'
    )
    text = models.TextField(verbose_name='متن سوال')
    order = models.IntegerField(verbose_name='شماره سوال')
    polarity = models.CharField(
        max_length=10,
        choices=POLARITY_CHOICES,
        verbose_name='بار سوال',
        help_text='مثبت یا منفی (برای محاسبه نمره)'
    )
    help_text = models.CharField(
        max_length=300,
        blank=True,
        verbose_name='راهنما',
        help_text='توضیح کمکی برای سوال (اختیاری)'
    )

    class Meta:
        verbose_name = 'سوال'
        verbose_name_plural = 'سوالات'
        ordering = ['test', 'order']
        unique_together = ['test', 'order']

    def __str__(self):
        return f"{self.test.title} - سوال {self.order}"


class AnswerOption(models.Model):
    """گزینه پاسخ برای هر سوال"""
    
    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name='options',
        verbose_name='سوال'
    )
    text = models.CharField(max_length=100, verbose_name='متن گزینه')
    value = models.IntegerField(
        verbose_name='مقدار',
        help_text='مقدار عددی این گزینه (برای محاسبه نمره)'
    )
    order = models.IntegerField(verbose_name='ترتیب نمایش')

    class Meta:
        verbose_name = 'گزینه پاسخ'
        verbose_name_plural = 'گزینه‌های پاسخ'
        ordering = ['question', 'order']

    def __str__(self):
        return f"{self.question} - {self.text}"


class ScoreInterpretation(models.Model):
    """تفسیر نمرات تست"""
    
    SEVERITY_CHOICES = [
        ('normal', 'طبیعی'),
        ('mild', 'خفیف'),
        ('moderate', 'متوسط'),
        ('severe', 'شدید'),
    ]

    test = models.ForeignKey(
        PsychologicalTest,
        on_delete=models.CASCADE,
        related_name='interpretations',
        verbose_name='تست'
    )
    min_score = models.IntegerField(verbose_name='حداقل نمره')
    max_score = models.IntegerField(verbose_name='حداکثر نمره')
    severity = models.CharField(
        max_length=15,
        choices=SEVERITY_CHOICES,
        verbose_name='سطح شدت'
    )
    title = models.CharField(max_length=150, verbose_name='عنوان تفسیر')
    description = models.TextField(verbose_name='توضیحات تفسیر')
    recommendation = models.TextField(
        blank=True,
        verbose_name='توصیه‌ها',
        help_text='پیشنهادات برای این سطح نمره'
    )
    color = models.CharField(
        max_length=20,
        default='gray',
        verbose_name='رنگ نمایش',
        help_text='برای UI (مثلاً: green, yellow, red)'
    )

    class Meta:
        verbose_name = 'تفسیر نمره'
        verbose_name_plural = 'تفسیرهای نمره'
        ordering = ['test', 'min_score']

    def __str__(self):
        return f"{self.test.title} - {self.min_score} تا {self.max_score}: {self.title}"


class TestResult(models.Model):
    """نتیجه تست کاربر"""
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='test_results',
        verbose_name='کاربر'
    )
    test = models.ForeignKey(
        PsychologicalTest,
        on_delete=models.CASCADE,
        related_name='results',
        verbose_name='تست'
    )
    total_score = models.IntegerField(verbose_name='نمره کل')
    interpretation = models.ForeignKey(
        ScoreInterpretation,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name='تفسیر نمره'
    )
    completed_at = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ انجام')
    duration_seconds = models.PositiveIntegerField(
        null=True,
        blank=True,
        verbose_name='مدت زمان پاسخ‌دهی (ثانیه)'
    )

    class Meta:
        verbose_name = 'نتیجه تست'
        verbose_name_plural = 'نتایج تست‌ها'
        ordering = ['-completed_at']

    def __str__(self):
        return f"{self.user.display_name} - {self.test.title} - نمره: {self.total_score}"

    def save(self, *args, **kwargs):
        # محاسبه تفسیر بر اساس نمره
        if not self.interpretation:
            self.interpretation = ScoreInterpretation.objects.filter(
                test=self.test,
                min_score__lte=self.total_score,
                max_score__gte=self.total_score
            ).first()
        super().save(*args, **kwargs)


class UserAnswer(models.Model):
    """پاسخ کاربر به هر سوال"""
    
    test_result = models.ForeignKey(
        TestResult,
        on_delete=models.CASCADE,
        related_name='answers',
        verbose_name='نتیجه تست'
    )
    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        verbose_name='سوال'
    )
    selected_option = models.ForeignKey(
        AnswerOption,
        on_delete=models.CASCADE,
        verbose_name='گزینه انتخابی'
    )
    score = models.IntegerField(
        verbose_name='نمره',
        help_text='نمره محاسبه شده برای این پاسخ'
    )

    class Meta:
        verbose_name = 'پاسخ کاربر'
        verbose_name_plural = 'پاسخ‌های کاربران'
        unique_together = ['test_result', 'question']

    def __str__(self):
        return f"{self.test_result.user.display_name} - {self.question}"

    def save(self, *args, **kwargs):
        # محاسبه نمره بر اساس بار سوال و مقدار گزینه
        if self.question.polarity == 'positive':
            # برای سوالات مثبت: اگر گزینه منفی انتخاب شد، نمره بگیر
            # فرض: value=0 یعنی "خیر" و value=1 یعنی "بله"
            self.score = 1 if self.selected_option.value == 0 else 0
        else:  # negative
            # برای سوالات منفی: اگر گزینه مثبت انتخاب شد، نمره بگیر
            self.score = self.selected_option.value
        
        super().save(*args, **kwargs)
