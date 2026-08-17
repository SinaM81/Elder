from django.db import models
from django.conf import settings


class PsychologicalTest(models.Model):
    """تست روانشناسی"""
    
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
        help_text='برای UI مثل green/yellow/red'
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
        blank=True,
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
        user_name = getattr(self.user, 'display_name', None) or str(self.user)
        return f"{user_name} - {self.test.title} - نمره: {self.total_score}"

    def save(self, *args, **kwargs):
        self.interpretation = ScoreInterpretation.objects.filter(
            test=self.test,
            min_score__lte=self.total_score,
            max_score__gte=self.total_score
        ).first()

        update_fields = kwargs.get('update_fields')
        if update_fields is not None:
            kwargs['update_fields'] = set(update_fields) | {'interpretation'}

        super().save(*args, **kwargs)


class UserAnswer(models.Model):
    """پاسخ کاربر به هر سوال"""
    
    ANSWER_CHOICES = [
        ('yes', 'بله'),
        ('no', 'خیر'),
    ]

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
    answer = models.CharField(
        max_length=3,
        choices=ANSWER_CHOICES,
        default='no',
        verbose_name='پاسخ کاربر'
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
        user_name = getattr(self.test_result.user, 'display_name', None) or str(self.test_result.user)
        return f"{user_name} - {self.question}"

    def save(self, *args, **kwargs):
        if self.question.polarity == 'positive':
            self.score = 1 if self.answer == 'no' else 0
        else:  # negative
            self.score = 1 if self.answer == 'yes' else 0

        super().save(*args, **kwargs)
