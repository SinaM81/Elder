# diet/models.py

from django.db import models
from accounts.models import CustomUser


# ───────────────────────────────────────
# ۱) دسته‌بندی مقالات
# ───────────────────────────────────────
class ArticleCategory(models.Model):
    """
    دسته‌بندی مقالات تغذیه‌ای
    مثال: دیابت، فشار خون، سلامت قلب، تقویت حافظه
    """
    name = models.CharField(
        max_length=100,
        unique=True,
        verbose_name='نام دسته‌بندی'
    )
    slug = models.SlugField(
        max_length=100,
        unique=True,
        allow_unicode=True,
        verbose_name='نامک (slug)',
        help_text='برای آدرس صفحه — مثال: diabetes'
    )
    icon = models.CharField(
        max_length=50,
        blank=True,
        verbose_name='آیکون',
        help_text='نام آیکون React Icons — مثال: GiHeartOrgan'
    )
    description = models.TextField(
        blank=True,
        verbose_name='توضیح کوتاه'
    )
    order = models.PositiveIntegerField(
        default=0,
        verbose_name='ترتیب نمایش'
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name='فعال'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'دسته‌بندی مقاله'
        verbose_name_plural = 'دسته‌بندی مقالات'
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


# ───────────────────────────────────────
# ۲) مقالات تغذیه‌ای
# ───────────────────────────────────────
class Article(models.Model):
    """
    مقالات و توصیه‌های تغذیه‌ای برای سالمندان
    """

    DIFFICULTY_CHOICES = [
        ('easy', '🟢 ساده'),
        ('medium', '🟡 متوسط'),
        ('advanced', '🔴 تخصصی'),
    ]

    category = models.ForeignKey(
        ArticleCategory,
        on_delete=models.CASCADE,
        related_name='articles',
        verbose_name='دسته‌بندی'
    )
    title = models.CharField(
        max_length=200,
        verbose_name='عنوان مقاله'
    )
    slug = models.SlugField(
        max_length=200,
        unique=True,
        allow_unicode=True,
        verbose_name='نامک (slug)'
    )
    summary = models.TextField(
        max_length=300,
        verbose_name='خلاصه',
        help_text='حداکثر ۳۰۰ کاراکتر — نمایش در لیست مقالات'
    )
    content = models.TextField(
        verbose_name='محتوای مقاله',
        help_text='متن کامل مقاله — از HTML ساده استفاده کنید'
    )
    image = models.ImageField(
        upload_to='diet/articles/',
        blank=True,
        null=True,
        verbose_name='تصویر مقاله'
    )
    difficulty = models.CharField(
        max_length=10,
        choices=DIFFICULTY_CHOICES,
        default='easy',
        verbose_name='سطح مطلب'
    )

    # ── مرتبط با بیماری‌ها ──
    suitable_for_diabetes = models.BooleanField(
        default=False,
        verbose_name='مناسب دیابت'
    )
    suitable_for_heart = models.BooleanField(
        default=False,
        verbose_name='مناسب بیماری قلبی'
    )
    suitable_for_blood_pressure = models.BooleanField(
        default=False,
        verbose_name='مناسب فشار خون'
    )
    suitable_for_alzheimer = models.BooleanField(
        default=False,
        verbose_name='مناسب آلزایمر'
    )

    # ── متادیتا ──
    author = models.CharField(
        max_length=100,
        blank=True,
        verbose_name='نویسنده / منبع'
    )
    is_published = models.BooleanField(
        default=True,
        verbose_name='منتشر شده'
    )
    is_featured = models.BooleanField(
        default=False,
        verbose_name='مقاله ویژه',
        help_text='در صفحه اصلی نمایش داده شود'
    )
    view_count = models.PositiveIntegerField(
        default=0,
        verbose_name='تعداد بازدید'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ ایجاد')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='آخرین ویرایش')

    class Meta:
        verbose_name = 'مقاله تغذیه‌ای'
        verbose_name_plural = 'مقالات تغذیه‌ای'
        ordering = ['-is_featured', '-created_at']

    def __str__(self):
        return self.title


# ───────────────────────────────────────
# ۳) نمونه رژیم غذایی
# ───────────────────────────────────────
class DietPlan(models.Model):
    """
    نمونه رژیم‌های غذایی آماده برای سالمندان
    """

    TARGET_CHOICES = [
        ('diabetes', 'کنترل دیابت'),
        ('blood_pressure', 'کاهش فشار خون'),
        ('heart', 'سلامت قلب'),
        ('weight_loss', 'کاهش وزن'),
        ('bone_health', 'تقویت استخوان'),
        ('memory', 'تقویت حافظه'),
        ('general', 'سلامت عمومی'),
    ]

    MEAL_DURATION_CHOICES = [
        ('1day', 'یک روزه'),
        ('3day', 'سه روزه'),
        ('7day', 'یک هفته‌ای'),
    ]

    title = models.CharField(
        max_length=200,
        verbose_name='عنوان رژیم'
    )
    target = models.CharField(
        max_length=20,
        choices=TARGET_CHOICES,
        verbose_name='هدف رژیم'
    )
    duration = models.CharField(
        max_length=10,
        choices=MEAL_DURATION_CHOICES,
        default='1day',
        verbose_name='مدت رژیم'
    )
    description = models.TextField(
        verbose_name='توضیحات رژیم'
    )
    calories_approx = models.PositiveIntegerField(
        blank=True,
        null=True,
        verbose_name='کالری تقریبی (روزانه)',
        help_text='بر حسب کیلوکالری'
    )
    image = models.ImageField(
        upload_to='diet/plans/',
        blank=True,
        null=True,
        verbose_name='تصویر'
    )
    warnings = models.TextField(
        blank=True,
        verbose_name='هشدارها و نکات',
        help_text='مثلاً: قبل از شروع با پزشک مشورت کنید'
    )
    is_published = models.BooleanField(
        default=True,
        verbose_name='منتشر شده'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ ایجاد')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='آخرین ویرایش')

    class Meta:
        verbose_name = 'رژیم غذایی'
        verbose_name_plural = 'رژیم‌های غذایی'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.title} ({self.get_target_display()})'


# ───────────────────────────────────────
# ۴) وعده‌های غذایی هر رژیم
# ───────────────────────────────────────
class Meal(models.Model):
    """
    هر وعده غذایی داخل یک رژیم
    """

    MEAL_TYPE_CHOICES = [
        ('breakfast', '🌅 صبحانه'),
        ('snack_am', '🍎 میان‌وعده صبح'),
        ('lunch', '🍽️ ناهار'),
        ('snack_pm', '🍇 میان‌وعده عصر'),
        ('dinner', '🌙 شام'),
    ]

    diet_plan = models.ForeignKey(
        DietPlan,
        on_delete=models.CASCADE,
        related_name='meals',
        verbose_name='رژیم غذایی'
    )
    day_number = models.PositiveIntegerField(
        default=1,
        verbose_name='روز چندم',
        help_text='برای رژیم‌های چند روزه'
    )
    meal_type = models.CharField(
        max_length=10,
        choices=MEAL_TYPE_CHOICES,
        verbose_name='نوع وعده'
    )
    title = models.CharField(
        max_length=200,
        verbose_name='عنوان غذا'
    )
    description = models.TextField(
        blank=True,
        verbose_name='توضیحات / دستور تهیه'
    )
    ingredients = models.TextField(
        blank=True,
        verbose_name='مواد لازم',
        help_text='هر ماده در یک خط'
    )
    calories = models.PositiveIntegerField(
        blank=True,
        null=True,
        verbose_name='کالری تقریبی'
    )
    order = models.PositiveIntegerField(
        default=0,
        verbose_name='ترتیب نمایش'
    )

    class Meta:
        verbose_name = 'وعده غذایی'
        verbose_name_plural = 'وعده‌های غذایی'
        ordering = ['day_number', 'order']

    def __str__(self):
        return f'روز {self.day_number} — {self.get_meal_type_display()}: {self.title}'


# ───────────────────────────────────────
# ۵) ذخیره علاقه‌مندی کاربران (بوکمارک)
# ───────────────────────────────────────
class Bookmark(models.Model):
    """
    مقالات یا رژیم‌هایی که کاربر ذخیره کرده
    """

    CONTENT_CHOICES = [
        ('article', 'مقاله'),
        ('diet_plan', 'رژیم غذایی'),
    ]

    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='diet_bookmarks',
        verbose_name='کاربر'
    )
    content_type = models.CharField(
        max_length=10,
        choices=CONTENT_CHOICES,
        verbose_name='نوع محتوا'
    )
    article = models.ForeignKey(
        Article,
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='bookmarks',
        verbose_name='مقاله'
    )
    diet_plan = models.ForeignKey(
        DietPlan,
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='bookmarks',
        verbose_name='رژیم غذایی'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='تاریخ ذخیره'
    )

    class Meta:
        verbose_name = 'علاقه‌مندی'
        verbose_name_plural = 'علاقه‌مندی‌ها'
        ordering = ['-created_at']
        # جلوگیری از ذخیره تکراری
        unique_together = [
            ('user', 'article'),
            ('user', 'diet_plan'),
        ]

    def __str__(self):
        if self.article:
            return f'{self.user.display_name} ← {self.article.title}'
        return f'{self.user.display_name} ← {self.diet_plan.title}'
