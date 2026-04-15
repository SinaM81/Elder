# reminiscence/models.py

from django.db import models
from accounts.models import CustomUser


# ───────────────────────────────────────
# ۱) خاطرات شخصی کاربر
# ───────────────────────────────────────
class Memory(models.Model):
    """
    خاطرات شخصی سالمند — متنی، تصویری یا صوتی
    """

    MEMORY_TYPE_CHOICES = [
        ('text', '📝 متنی'),
        ('image', '🖼️ تصویری'),
        ('audio', '🎙️ صوتی'),
    ]

    MOOD_CHOICES = [
        ('very_happy', 'خیلی خوشحال'),
        ('happy', 'خوشحال'),
        ('neutral', 'معمولی'),
        ('sad', 'غمگین'),
        ('nostalgic', 'نوستالژیک'),
    ]

    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='memories',
        verbose_name='کاربر'
    )
    title = models.CharField(
        max_length=200,
        verbose_name='عنوان خاطره'
    )
    memory_type = models.CharField(
        max_length=10,
        choices=MEMORY_TYPE_CHOICES,
        default='text',
        verbose_name='نوع خاطره'
    )

    # ── محتوا ──
    text_content = models.TextField(
        blank=True,
        verbose_name='متن خاطره',
        help_text='شرح خاطره به صورت متنی'
    )
    image = models.ImageField(
        upload_to='reminiscence/memories/images/',
        blank=True,
        null=True,
        verbose_name='تصویر خاطره'
    )
    audio = models.FileField(
        upload_to='reminiscence/memories/audio/',
        blank=True,
        null=True,
        verbose_name='فایل صوتی',
        help_text='فرمت‌های مجاز: mp3, wav, ogg'
    )

    # ── اطلاعات تکمیلی ──
    memory_date = models.CharField(
        max_length=100,
        blank=True,
        verbose_name='تاریخ خاطره',
        help_text='مثال: تابستان ۱۳۵۵ یا دهه ۶۰'
    )
    location = models.CharField(
        max_length=200,
        blank=True,
        verbose_name='مکان خاطره',
        help_text='مثال: خانه مادربزرگ، پارک شهر'
    )
    people_involved = models.CharField(
        max_length=300,
        blank=True,
        verbose_name='افراد مرتبط',
        help_text='مثال: پدربزرگ، دوست دوران مدرسه'
    )
    mood = models.CharField(
        max_length=15,
        choices=MOOD_CHOICES,
        blank=True,
        verbose_name='حس و حال خاطره'
    )
    tags = models.CharField(
        max_length=300,
        blank=True,
        verbose_name='برچسب‌ها',
        help_text='با کاما جدا کنید — مثال: کودکی، نوروز، مدرسه'
    )

    is_favorite = models.BooleanField(
        default=False,
        verbose_name='خاطره محبوب'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ ثبت')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='آخرین ویرایش')

    class Meta:
        verbose_name = 'خاطره'
        verbose_name_plural = 'خاطرات'
        ordering = ['-is_favorite', '-created_at']

    def __str__(self):
        return f'{self.title} — {self.user.display_name}'


# ───────────────────────────────────────
# ۲) پلی‌لیست محتوای نوستالژیک
# ───────────────────────────────────────
class NostalgiaPlaylist(models.Model):
    """
    دسته‌بندی محتوای نوستالژیک
    مثال: ترانه‌های دهه ۵۰، فیلم‌های قدیمی، صداهای طبیعت
    """

    name = models.CharField(
        max_length=150,
        verbose_name='نام پلی‌لیست'
    )
    description = models.TextField(
        blank=True,
        verbose_name='توضیحات'
    )
    cover_image = models.ImageField(
        upload_to='reminiscence/playlists/',
        blank=True,
        null=True,
        verbose_name='تصویر کاور'
    )
    decade = models.CharField(
        max_length=50,
        blank=True,
        verbose_name='دهه مرتبط',
        help_text='مثال: دهه ۴۰، دهه ۵۰'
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
        verbose_name = 'پلی‌لیست نوستالژیک'
        verbose_name_plural = 'پلی‌لیست‌های نوستالژیک'
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


# ───────────────────────────────────────
# ۳) محتوای نوستالژیک (موسیقی / فیلم / تصویر)
# ───────────────────────────────────────
class NostalgicMedia(models.Model):
    """
    موسیقی‌ها، فیلم‌ها و تصاویر قدیمی برای خاطره‌درمانی
    """

    MEDIA_TYPE_CHOICES = [
        ('music', '🎵 موسیقی'),
        ('video', '🎬 فیلم / کلیپ'),
        ('image', '🖼️ تصویر قدیمی'),
    ]

    playlist = models.ForeignKey(
        NostalgiaPlaylist,
        on_delete=models.CASCADE,
        related_name='media_items',
        verbose_name='پلی‌لیست'
    )
    title = models.CharField(
        max_length=200,
        verbose_name='عنوان'
    )
    media_type = models.CharField(
        max_length=10,
        choices=MEDIA_TYPE_CHOICES,
        verbose_name='نوع محتوا'
    )
    description = models.TextField(
        blank=True,
        verbose_name='توضیحات',
        help_text='داستان پشت این محتوا یا اطلاعات تاریخی'
    )

    # ── فایل‌ها ──
    file = models.FileField(
        upload_to='reminiscence/media/',
        blank=True,
        null=True,
        verbose_name='فایل',
        help_text='فایل صوتی، ویدیویی یا تصویری'
    )
    thumbnail = models.ImageField(
        upload_to='reminiscence/media/thumbnails/',
        blank=True,
        null=True,
        verbose_name='تصویر بندانگشتی'
    )
    external_url = models.URLField(
        blank=True,
        verbose_name='لینک خارجی',
        help_text='لینک یوتیوب، آپارات یا سایر منابع'
    )

    # ── اطلاعات تکمیلی ──
    artist = models.CharField(
        max_length=150,
        blank=True,
        verbose_name='هنرمند / خواننده'
    )
    year = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='سال تولید',
        help_text='مثال: ۱۳۴۵ یا دهه ۵۰'
    )
    duration = models.CharField(
        max_length=10,
        blank=True,
        verbose_name='مدت زمان',
        help_text='مثال: 3:45'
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
        verbose_name = 'محتوای نوستالژیک'
        verbose_name_plural = 'محتوای نوستالژیک'
        ordering = ['order', '-created_at']

    def __str__(self):
        return f'{self.get_media_type_display()} — {self.title}'


# ───────────────────────────────────────
# ۴) علاقه‌مندی محتوای نوستالژیک
# ───────────────────────────────────────
class MediaLike(models.Model):
    """
    لایک محتوای نوستالژیک توسط کاربر
    """
    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='media_likes',
        verbose_name='کاربر'
    )
    media = models.ForeignKey(
        NostalgicMedia,
        on_delete=models.CASCADE,
        related_name='likes',
        verbose_name='محتوا'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'لایک'
        verbose_name_plural = 'لایک‌ها'
        unique_together = ('user', 'media')

    def __str__(self):
        return f'{self.user.display_name} ❤ {self.media.title}'
