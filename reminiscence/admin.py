# reminiscence/admin.py

from django.contrib import admin
from .models import Memory, NostalgiaPlaylist, NostalgicMedia, MediaLike


# ───────────────────────────────────────
# خاطرات شخصی
# ───────────────────────────────────────
@admin.register(Memory)
class MemoryAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'user', 'memory_type', 'mood',
        'is_favorite', 'memory_date', 'created_at'
    ]
    list_filter = ['memory_type', 'mood', 'is_favorite', 'created_at']
    search_fields = ['title', 'text_content', 'tags', 'user__display_name']
    readonly_fields = ['created_at', 'updated_at']
    list_editable = ['is_favorite']

    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('user', 'title', 'memory_type')
        }),
        ('محتوا', {
            'fields': ('text_content', 'image', 'audio'),
            'description': '📌 بر اساس نوع خاطره، فیلد مربوطه را پر کنید'
        }),
        ('جزئیات خاطره', {
            'fields': ('memory_date', 'location', 'people_involved', 'mood', 'tags')
        }),
        ('تنظیمات', {
            'fields': ('is_favorite', 'created_at', 'updated_at')
        }),
    )


# ───────────────────────────────────────
# محتوای نوستالژیک (Inline)
# ───────────────────────────────────────
class NostalgicMediaInline(admin.TabularInline):
    model = NostalgicMedia
    extra = 1
    fields = ['title', 'media_type', 'artist', 'year', 'duration', 'order', 'is_active']
    ordering = ['order']


# ───────────────────────────────────────
# پلی‌لیست‌ها
# ───────────────────────────────────────
@admin.register(NostalgiaPlaylist)
class NostalgiaPlaylistAdmin(admin.ModelAdmin):
    list_display = ['name', 'decade', 'order', 'is_active', 'media_count']
    list_editable = ['order', 'is_active']
    search_fields = ['name', 'description']
    inlines = [NostalgicMediaInline]

    def media_count(self, obj):
        return obj.media_items.count()
    media_count.short_description = 'تعداد محتوا'


# ───────────────────────────────────────
# محتوای نوستالژیک (جداگانه)
# ───────────────────────────────────────
@admin.register(NostalgicMedia)
class NostalgicMediaAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'playlist', 'media_type', 'artist',
        'year', 'duration', 'is_active', 'like_count'
    ]
    list_filter = ['media_type', 'playlist', 'is_active']
    list_editable = ['is_active']
    search_fields = ['title', 'artist', 'description']

    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('playlist', 'title', 'media_type', 'description')
        }),
        ('فایل‌ها', {
            'fields': ('file', 'thumbnail', 'external_url'),
            'description': '📁 فایل مستقیم آپلود کنید یا لینک خارجی وارد کنید'
        }),
        ('اطلاعات تکمیلی', {
            'fields': ('artist', 'year', 'duration')
        }),
        ('تنظیمات', {
            'fields': ('order', 'is_active')
        }),
    )

    def like_count(self, obj):
        return obj.likes.count()
    like_count.short_description = '❤ لایک'


# ───────────────────────────────────────
# لایک‌ها
# ───────────────────────────────────────
@admin.register(MediaLike)
class MediaLikeAdmin(admin.ModelAdmin):
    list_display = ['user', 'media', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user__display_name', 'media__title']
    readonly_fields = ['created_at']
