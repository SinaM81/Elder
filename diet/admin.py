# diet/admin.py

from django.contrib import admin
from .models import ArticleCategory, Article, DietPlan, Meal, Bookmark


# ───────────────────────────────────────
# دسته‌بندی مقالات
# ───────────────────────────────────────
@admin.register(ArticleCategory)
class ArticleCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'icon', 'order', 'is_active', 'article_count']
    list_editable = ['order', 'is_active']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name']

    def article_count(self, obj):
        return obj.articles.count()
    article_count.short_description = 'تعداد مقالات'


# ───────────────────────────────────────
# مقالات تغذیه‌ای
# ───────────────────────────────────────
@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'category', 'difficulty', 'is_published',
        'is_featured', 'view_count', 'created_at'
    ]
    list_filter = [
        'category', 'difficulty', 'is_published', 'is_featured',
        'suitable_for_diabetes', 'suitable_for_heart',
        'suitable_for_blood_pressure', 'suitable_for_alzheimer',
    ]
    list_editable = ['is_published', 'is_featured']
    search_fields = ['title', 'summary', 'content']
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ['view_count', 'created_at', 'updated_at']
    date_hierarchy = 'created_at'

    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('title', 'slug', 'category', 'summary', 'content', 'image')
        }),
        ('سطح و نویسنده', {
            'fields': ('difficulty', 'author')
        }),
        ('مناسب برای بیماری‌ها', {
            'fields': (
                'suitable_for_diabetes',
                'suitable_for_heart',
                'suitable_for_blood_pressure',
                'suitable_for_alzheimer',
            ),
            'description': '✅ مشخص کنید این مقاله برای چه بیمارانی مناسب است'
        }),
        ('وضعیت انتشار', {
            'fields': ('is_published', 'is_featured')
        }),
        ('آمار', {
            'fields': ('view_count', 'created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


# ───────────────────────────────────────
# وعده‌های غذایی (Inline)
# ───────────────────────────────────────
class MealInline(admin.TabularInline):
    model = Meal
    extra = 1
    fields = ['day_number', 'meal_type', 'title', 'calories', 'order']
    ordering = ['day_number', 'order']


# ───────────────────────────────────────
# رژیم‌های غذایی
# ───────────────────────────────────────
@admin.register(DietPlan)
class DietPlanAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'target', 'duration',
        'calories_approx', 'is_published', 'meal_count'
    ]
    list_filter = ['target', 'duration', 'is_published']
    list_editable = ['is_published']
    search_fields = ['title', 'description']
    readonly_fields = ['created_at', 'updated_at']
    inlines = [MealInline]

    fieldsets = (
        ('اطلاعات رژیم', {
            'fields': ('title', 'target', 'duration', 'description', 'image')
        }),
        ('اطلاعات تغذیه‌ای', {
            'fields': ('calories_approx',)
        }),
        ('هشدارها', {
            'fields': ('warnings',),
            'description': '⚠️ نکات مهم پزشکی برای کاربران'
        }),
        ('وضعیت', {
            'fields': ('is_published', 'created_at', 'updated_at')
        }),
    )

    def meal_count(self, obj):
        return obj.meals.count()
    meal_count.short_description = 'تعداد وعده‌ها'


# ───────────────────────────────────────
# وعده‌های غذایی (جداگانه)
# ───────────────────────────────────────
@admin.register(Meal)
class MealAdmin(admin.ModelAdmin):
    list_display = ['diet_plan', 'day_number', 'meal_type', 'title', 'calories']
    list_filter = ['meal_type', 'day_number']
    search_fields = ['title', 'description']


# ───────────────────────────────────────
# علاقه‌مندی‌ها
# ───────────────────────────────────────
@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ['user', 'content_type', 'article', 'diet_plan', 'created_at']
    list_filter = ['content_type', 'created_at']
    search_fields = ['user__phone', 'user__display_name']
    readonly_fields = ['created_at']
