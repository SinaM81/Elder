# diet/serializers.py

from rest_framework import serializers
from .models import ArticleCategory, Article, DietPlan, Meal, Bookmark


# ───────────────────────────────────────
# دسته‌بندی مقالات
# ───────────────────────────────────────
class ArticleCategorySerializer(serializers.ModelSerializer):
    article_count = serializers.SerializerMethodField()

    class Meta:
        model = ArticleCategory
        fields = ['id', 'name', 'slug', 'icon', 'description', 'article_count']

    def get_article_count(self, obj):
        return obj.articles.filter(is_published=True).count()


# ───────────────────────────────────────
# مقالات — لیست (خلاصه)
# ───────────────────────────────────────
class ArticleListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Article
        fields = [
            'id', 'title', 'slug', 'summary', 'image',
            'category', 'category_name', 'difficulty',
            'is_featured', 'view_count', 'created_at',
        ]


# ───────────────────────────────────────
# مقالات — جزئیات (کامل)
# ───────────────────────────────────────
class ArticleDetailSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = [
            'id', 'title', 'slug', 'summary', 'content', 'image',
            'category', 'category_name', 'difficulty', 'author',
            'suitable_for_diabetes', 'suitable_for_heart',
            'suitable_for_blood_pressure', 'suitable_for_alzheimer',
            'is_featured', 'view_count', 'created_at', 'updated_at',
            'is_bookmarked',
        ]

    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Bookmark.objects.filter(
                user=request.user,
                article=obj
            ).exists()
        return False


# ───────────────────────────────────────
# وعده‌های غذایی
# ───────────────────────────────────────
class MealSerializer(serializers.ModelSerializer):
    meal_type_display = serializers.CharField(
        source='get_meal_type_display', read_only=True
    )

    class Meta:
        model = Meal
        fields = [
            'id', 'day_number', 'meal_type', 'meal_type_display',
            'title', 'description', 'ingredients', 'calories', 'order',
        ]


# ───────────────────────────────────────
# رژیم غذایی — لیست
# ───────────────────────────────────────
class DietPlanListSerializer(serializers.ModelSerializer):
    target_display = serializers.CharField(
        source='get_target_display', read_only=True
    )
    duration_display = serializers.CharField(
        source='get_duration_display', read_only=True
    )
    meal_count = serializers.SerializerMethodField()

    class Meta:
        model = DietPlan
        fields = [
            'id', 'title', 'target', 'target_display',
            'duration', 'duration_display',
            'calories_approx', 'image', 'meal_count', 'created_at',
        ]

    def get_meal_count(self, obj):
        return obj.meals.count()


# ───────────────────────────────────────
# رژیم غذایی — جزئیات (با وعده‌ها)
# ───────────────────────────────────────
class DietPlanDetailSerializer(serializers.ModelSerializer):
    target_display = serializers.CharField(
        source='get_target_display', read_only=True
    )
    duration_display = serializers.CharField(
        source='get_duration_display', read_only=True
    )
    meals = MealSerializer(many=True, read_only=True)
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = DietPlan
        fields = [
            'id', 'title', 'target', 'target_display',
            'duration', 'duration_display', 'description',
            'calories_approx', 'image', 'warnings',
            'meals', 'created_at', 'updated_at',
            'is_bookmarked',
        ]

    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Bookmark.objects.filter(
                user=request.user,
                diet_plan=obj
            ).exists()
        return False


# ───────────────────────────────────────
# بوکمارک
# ───────────────────────────────────────
class BookmarkSerializer(serializers.ModelSerializer):
    # برای نمایش اطلاعات خلاصه محتوای ذخیره‌شده
    article_title = serializers.CharField(
        source='article.title', read_only=True, default=None
    )
    diet_plan_title = serializers.CharField(
        source='diet_plan.title', read_only=True, default=None
    )

    class Meta:
        model = Bookmark
        fields = [
            'id', 'content_type',
            'article', 'article_title',
            'diet_plan', 'diet_plan_title',
            'created_at',
        ]
        read_only_fields = ['created_at']

    def validate(self, data):
        content_type = data.get('content_type')

        if content_type == 'article' and not data.get('article'):
            raise serializers.ValidationError('برای بوکمارک مقاله، فیلد article الزامی است.')

        if content_type == 'diet_plan' and not data.get('diet_plan'):
            raise serializers.ValidationError('برای بوکمارک رژیم، فیلد diet_plan الزامی است.')

        return data

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
