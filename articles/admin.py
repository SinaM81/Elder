import os
import uuid

from django import forms
from django.contrib import admin
from django.contrib.admin.views.decorators import staff_member_required
from django.core.files.storage import default_storage
from django.http import JsonResponse
from django.urls import path, reverse
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from PIL import Image

from .models import Author, Category, Tag, Article, ArticleBookmark


class RichArticleEditorWidget(forms.Widget):
    class Media:
        css = {'all': ('articles/article-editor.css',)}
        js = ('articles/article-editor.js',)

    def render(self, name, value, attrs=None, renderer=None):
        value = value or ''
        attrs = attrs or {}
        editor_id = attrs.get('id', f'id_{name}')
        upload_url = reverse('admin:articles_article_upload_image')
        return mark_safe(
            f'''
            <div class="elder-rich-editor" data-editor-for="{editor_id}">
              <div class="elder-rich-toolbar" role="toolbar" aria-label="ابزارهای ویرایش مقاله">
                <button type="button" data-command="formatBlock" data-value="h1">عنوان اصلی</button>
                <button type="button" data-command="formatBlock" data-value="h2">عنوان</button>
                <button type="button" data-command="formatBlock" data-value="p">پاراگراف</button>
                <button type="button" data-command="bold"><strong>ضخیم</strong></button>
                <button type="button" data-command="italic"><em>کج</em></button>
                <button type="button" data-command="insertUnorderedList">فهرست</button>
                <button type="button" data-command="formatBlock" data-value="blockquote">نقل‌قول</button>
                <button type="button" data-action="image">درج تصویر</button>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden data-image-input>
              </div>
              <div class="elder-rich-content" contenteditable="true"
                   data-content-editor data-upload-url="{upload_url}"
                   aria-label="محتوای مقاله">{value}</div>
              <textarea name="{name}" id="{editor_id}" hidden data-content-source>{value}</textarea>
              <p class="elder-rich-help">تصاویر میان متن آپلود می‌شوند. اندازه هر تصویر بهتر است کمتر از ۵ مگابایت باشد.</p>
            </div>
            '''
        )


class ArticleAdminForm(forms.ModelForm):
    class Meta:
        model = Article
        fields = '__all__'
        widgets = {'content': RichArticleEditorWidget()}


@admin.register(Author)
class AuthorAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'specialty', 'articles_count', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('full_name', 'specialty', 'bio')
    list_editable = ('is_active',)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'image_preview', 'parent', 'order', 'is_active')
    list_filter = ('is_active', 'parent')
    search_fields = ('name',)
    prepopulated_fields = {'slug': ('name',)}
    list_editable = ('order', 'is_active')

    @admin.display(description='تصویر')
    def image_preview(self, obj):
        if not obj.image:
            return '—'
        return format_html(
            '<img src="{}" style="width:48px;height:48px;object-fit:cover;border-radius:10px;" />',
            obj.image.url,
        )


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    search_fields = ('name',)
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    form = ArticleAdminForm
    list_display = (
        'title', 'author', 'category', 'status',
        'is_featured', 'views_count', 'published_at'
    )
    list_filter = ('status', 'is_featured', 'category', 'author')
    search_fields = ('title', 'summary', 'content')
    prepopulated_fields = {'slug': ('title',)}
    filter_horizontal = ('tags',)
    list_editable = ('status', 'is_featured')
    date_hierarchy = 'published_at'
    readonly_fields = ('views_count', 'created_at', 'updated_at')

    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('title', 'slug', 'author', 'category', 'tags')
        }),
        ('محتوا', {
            'fields': ('cover_image', 'summary', 'content', 'reading_time')
        }),
        ('وضعیت', {
            'fields': ('status', 'is_featured', 'published_at')
        }),
        ('آمار', {
            'fields': ('views_count', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                'upload-image/',
                self.admin_site.admin_view(self.upload_image),
                name='articles_article_upload_image',
            ),
        ]
        return custom_urls + urls

    @staticmethod
    @staff_member_required
    def upload_image(request):
        if request.method != 'POST':
            return JsonResponse({'error': 'فقط درخواست POST مجاز است.'}, status=405)

        uploaded = request.FILES.get('image')
        if not uploaded:
            return JsonResponse({'error': 'فایلی ارسال نشده است.'}, status=400)

        if uploaded.size > 5 * 1024 * 1024:
            return JsonResponse({'error': 'حجم تصویر نباید بیشتر از ۵ مگابایت باشد.'}, status=400)

        try:
            image = Image.open(uploaded)
            image.verify()
        except Exception:
            return JsonResponse({'error': 'فایل ارسال‌شده تصویر معتبر نیست.'}, status=400)

        uploaded.seek(0)
        extension = os.path.splitext(uploaded.name)[1].lower() or '.jpg'
        filename = f'articles/content/{uuid.uuid4().hex}{extension}'
        saved_path = default_storage.save(filename, uploaded)
        return JsonResponse({
            'url': default_storage.url(saved_path),
        })


@admin.register(ArticleBookmark)
class ArticleBookmarkAdmin(admin.ModelAdmin):
    list_display = ('user', 'article', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('user__display_name', 'article__title')
