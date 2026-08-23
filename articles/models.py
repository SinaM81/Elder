from django.db import models
from django.conf import settings


class Author(models.Model):
    """نویسنده مقالات"""

    full_name = models.CharField(max_length=150, verbose_name='نام کامل')
    avatar = models.ImageField(
        upload_to='authors/avatars/',
        blank=True,
        null=True,
        verbose_name='تصویر'
    )
    bio = models.TextField(verbose_name='بیوگرافی')
    specialty = models.CharField(
        max_length=200,
        blank=True,
        verbose_name='تخصص',
        help_text='مثلاً: متخصص طب سالمندان'
    )
    email = models.EmailField(blank=True, verbose_name='ایمیل')
    website = models.URLField(blank=True, verbose_name='وبسایت')
    linkedin = models.URLField(blank=True, verbose_name='لینکدین')
    is_active = models.BooleanField(default=True, verbose_name='فعال')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'نویسنده'
        verbose_name_plural = 'نویسندگان'
        ordering = ['full_name']

    def __str__(self):
        return f"{self.full_name} - {self.specialty}"

    @property
    def articles_count(self):
        return self.articles.count()


class Category(models.Model):
    """دسته‌بندی مقالات"""

    name = models.CharField(max_length=100, verbose_name='نام دسته‌بندی')
    slug = models.SlugField(unique=True, allow_unicode=True, verbose_name='اسلاگ')
    icon = models.CharField(
        max_length=50,
        blank=True,
        verbose_name='آیکون',
        help_text='نام آیکون React'
    )
    image = models.ImageField(
        upload_to='articles/categories/',
        blank=True,
        null=True,
        verbose_name='تصویر دسته‌بندی'
    )
    description = models.TextField(blank=True, verbose_name='توضیحات')
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='children',
        verbose_name='دسته‌بندی والد'
    )
    is_active = models.BooleanField(default=True, verbose_name='فعال')
    order = models.IntegerField(default=0, verbose_name='ترتیب نمایش')

    class Meta:
        verbose_name = 'دسته‌بندی'
        verbose_name_plural = 'دسته‌بندی‌ها'
        ordering = ['order', 'name']

    def __str__(self):
        if self.parent:
            return f"{self.parent.name} » {self.name}"
        return self.name


class Tag(models.Model):
    """برچسب مقالات"""

    name = models.CharField(max_length=80, unique=True, verbose_name='نام برچسب')
    slug = models.SlugField(unique=True, allow_unicode=True, verbose_name='اسلاگ')

    class Meta:
        verbose_name = 'برچسب'
        verbose_name_plural = 'برچسب‌ها'
        ordering = ['name']

    def __str__(self):
        return self.name


class Article(models.Model):
    """مقاله"""

    STATUS_CHOICES = [
        ('draft', 'پیش‌نویس'),
        ('published', 'منتشر شده'),
        ('archived', 'آرشیو شده'),
    ]

    title = models.CharField(max_length=300, verbose_name='عنوان')
    slug = models.SlugField(
        unique=True,
        allow_unicode=True,
        verbose_name='اسلاگ'
    )
    author = models.ForeignKey(
        Author,
        on_delete=models.CASCADE,
        related_name='articles',
        verbose_name='نویسنده'
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        related_name='articles',
        verbose_name='دسته‌بندی'
    )
    tags = models.ManyToManyField(
        Tag,
        blank=True,
        related_name='articles',
        verbose_name='برچسب‌ها'
    )
    cover_image = models.ImageField(
        upload_to='articles/covers/',
        blank=True,
        null=True,
        verbose_name='تصویر کاور'
    )
    summary = models.TextField(
        max_length=500,
        verbose_name='خلاصه',
        help_text='خلاصه‌ای کوتاه برای نمایش در لیست'
    )
    content = models.TextField(verbose_name='محتوا')
    reading_time = models.PositiveIntegerField(
        default=5,
        verbose_name='زمان مطالعه (دقیقه)'
    )
    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='draft',
        verbose_name='وضعیت'
    )
    is_featured = models.BooleanField(
        default=False,
        verbose_name='مقاله ویژه'
    )
    views_count = models.PositiveIntegerField(
        default=0,
        verbose_name='تعداد بازدید'
    )
    published_at = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name='تاریخ انتشار'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'مقاله'
        verbose_name_plural = 'مقالات'
        ordering = ['-published_at']

    def __str__(self):
        return self.title


class ArticleBookmark(models.Model):
    """ذخیره مقاله توسط کاربر"""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='article_bookmarks',
        verbose_name='کاربر'
    )
    article = models.ForeignKey(
        Article,
        on_delete=models.CASCADE,
        related_name='bookmarks',
        verbose_name='مقاله'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'ذخیره مقاله'
        verbose_name_plural = 'مقالات ذخیره شده'
        unique_together = ['user', 'article']

    def __str__(self):
        return f"{self.user.display_name} » {self.article.title}"
