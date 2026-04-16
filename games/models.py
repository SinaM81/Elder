from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator


# ──────────────────────────────────────────────
#  بازی ۱: جفت‌کردن کارت‌ها (Memory Match)
# ──────────────────────────────────────────────

class CardTheme(models.Model):
    """تم‌های مختلف برای کارت‌ها (مثلاً گل‌ها، حیوانات، اشیای قدیمی)"""
    title = models.CharField("عنوان تم", max_length=100)
    slug = models.SlugField(unique=True, allow_unicode=True)
    icon = models.ImageField("آیکون تم", upload_to='games/themes/', blank=True)
    is_active = models.BooleanField("فعال", default=True)
    order = models.PositiveIntegerField("ترتیب", default=0)

    class Meta:
        verbose_name = "تم کارت"
        verbose_name_plural = "تم‌های کارت"
        ordering = ['order']

    def __str__(self):
        return self.title


class Card(models.Model):
    """هر کارت شامل یک تصویر و متعلق به یک تم"""
    theme = models.ForeignKey(
        CardTheme,
        on_delete=models.CASCADE,
        related_name='cards',
        verbose_name="تم"
    )
    title = models.CharField("عنوان کارت", max_length=100)
    image = models.ImageField("تصویر کارت", upload_to='games/cards/')

    class Meta:
        verbose_name = "کارت"
        verbose_name_plural = "کارت‌ها"

    def __str__(self):
        return f"{self.theme.title} - {self.title}"


class DifficultyLevel(models.TextChoices):
    EASY = 'easy', 'آسان (۴ جفت)'
    MEDIUM = 'medium', 'متوسط (۶ جفت)'
    HARD = 'hard', 'سخت (۸ جفت)'


PAIR_COUNTS = {
    'easy': 4,
    'medium': 6,
    'hard': 8,
}


class MemoryMatchResult(models.Model):
    """ثبت نتیجه هر بازی Memory Match"""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='memory_match_results',
        verbose_name="کاربر"
    )
    theme = models.ForeignKey(
        CardTheme,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="تم"
    )
    difficulty = models.CharField(
        "سطح سختی",
        max_length=10,
        choices=DifficultyLevel.choices,
        default=DifficultyLevel.EASY
    )
    total_pairs = models.PositiveIntegerField("تعداد جفت‌ها")
    moves = models.PositiveIntegerField("تعداد حرکات", validators=[MinValueValidator(1)])
    time_seconds = models.PositiveIntegerField("زمان (ثانیه)")
    score = models.FloatField("امتیاز", editable=False)
    is_completed = models.BooleanField("تکمیل شده", default=True)
    played_at = models.DateTimeField("زمان بازی", auto_now_add=True)

    class Meta:
        verbose_name = "نتیجه بازی کارت"
        verbose_name_plural = "نتایج بازی کارت"
        ordering = ['-played_at']

    def save(self, *args, **kwargs):
        # فرمول امتیاز: (تعداد_جفت * 100) / حرکات * ضریب_زمانی
        if self.moves > 0:
            time_bonus = max(0.5, 1 - (self.time_seconds / 300))  # حداکثر ۵ دقیقه
            self.score = round((self.total_pairs * 100 / self.moves) * time_bonus, 1)
        else:
            self.score = 0
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user} - {self.score} امتیاز ({self.difficulty})"


# ──────────────────────────────────────────────
#  بازی ۲: تکمیل ضرب‌المثل و شعر
# ──────────────────────────────────────────────

class ProverbCategory(models.Model):
    """دسته‌بندی سوالات (ضرب‌المثل، شعر، ترانه قدیمی و...)"""
    title = models.CharField("عنوان دسته", max_length=100)
    slug = models.SlugField(unique=True, allow_unicode=True)
    icon = models.CharField("ایموجی/آیکون", max_length=10, default="📜")
    is_active = models.BooleanField("فعال", default=True)
    order = models.PositiveIntegerField("ترتیب", default=0)

    class Meta:
        verbose_name = "دسته‌بندی سوال"
        verbose_name_plural = "دسته‌بندی سوالات"
        ordering = ['order']

    def __str__(self):
        return self.title


class ProverbQuestion(models.Model):
    """هر سوال: نیمه اول + ۴ گزینه + جواب صحیح"""

    class DifficultyChoices(models.TextChoices):
        EASY = 'easy', 'آسان'
        MEDIUM = 'medium', 'متوسط'
        HARD = 'hard', 'سخت'

    category = models.ForeignKey(
        ProverbCategory,
        on_delete=models.CASCADE,
        related_name='questions',
        verbose_name="دسته‌بندی"
    )
    question_text = models.TextField(
        "متن سوال (نیمه اول)",
        help_text="مثال: «تا تنور گرم است...»"
    )
    hint = models.CharField(
        "راهنمایی",
        max_length=255,
        blank=True,
        help_text="یک سرنخ کوچک برای کمک"
    )
    option_1 = models.CharField("گزینه ۱", max_length=255)
    option_2 = models.CharField("گزینه ۲", max_length=255)
    option_3 = models.CharField("گزینه ۳", max_length=255)
    option_4 = models.CharField("گزینه ۴", max_length=255)
    correct_option = models.PositiveSmallIntegerField(
        "گزینه صحیح",
        choices=[(1, 'گزینه ۱'), (2, 'گزینه ۲'), (3, 'گزینه ۳'), (4, 'گزینه ۴')]
    )
    difficulty = models.CharField(
        "سطح سختی",
        max_length=10,
        choices=DifficultyChoices.choices,
        default=DifficultyChoices.EASY
    )
    is_active = models.BooleanField("فعال", default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "سوال ضرب‌المثل/شعر"
        verbose_name_plural = "سوالات ضرب‌المثل/شعر"
        ordering = ['category', 'difficulty']

    def __str__(self):
        return self.question_text[:50]

    @property
    def correct_answer_text(self):
        return getattr(self, f'option_{self.correct_option}')


class ProverbQuizResult(models.Model):
    """نتیجه هر دور بازی ضرب‌المثل"""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='proverb_quiz_results',
        verbose_name="کاربر"
    )
    category = models.ForeignKey(
        ProverbCategory,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="دسته‌بندی"
    )
    total_questions = models.PositiveIntegerField("تعداد کل سوالات")
    correct_answers = models.PositiveIntegerField("پاسخ‌های صحیح")
    wrong_answers = models.PositiveIntegerField("پاسخ‌های غلط")
    score = models.FloatField("امتیاز (از ۱۰۰)")
    time_seconds = models.PositiveIntegerField("زمان کل (ثانیه)", null=True, blank=True)
    played_at = models.DateTimeField("زمان بازی", auto_now_add=True)

    class Meta:
        verbose_name = "نتیجه بازی ضرب‌المثل"
        verbose_name_plural = "نتایج بازی ضرب‌المثل"
        ordering = ['-played_at']

    def save(self, *args, **kwargs):
        if self.total_questions > 0:
            self.score = round((self.correct_answers / self.total_questions) * 100, 1)
        else:
            self.score = 0
        self.wrong_answers = self.total_questions - self.correct_answers
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user} - {self.score}% ({self.correct_answers}/{self.total_questions})"


class ProverbUserAnswer(models.Model):
    """ثبت جزئیات هر پاسخ کاربر"""
    result = models.ForeignKey(
        ProverbQuizResult,
        on_delete=models.CASCADE,
        related_name='answers',
        verbose_name="نتیجه"
    )
    question = models.ForeignKey(
        ProverbQuestion,
        on_delete=models.CASCADE,
        verbose_name="سوال"
    )
    selected_option = models.PositiveSmallIntegerField("گزینه انتخاب شده")
    is_correct = models.BooleanField("صحیح بود؟")
    answered_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "پاسخ کاربر"
        verbose_name_plural = "پاسخ‌های کاربران"
        unique_together = ['result', 'question']

    def save(self, *args, **kwargs):
        self.is_correct = (self.selected_option == self.question.correct_option)
        super().save(*args, **kwargs)
