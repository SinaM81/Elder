from rest_framework import serializers
from .models import Author, Category, Tag, Article, ArticleBookmark


class AuthorMiniSerializer(serializers.ModelSerializer):
    """نمایش کوتاه نویسنده در لیست مقالات"""

    class Meta:
        model = Author
        fields = ['id', 'full_name', 'avatar', 'specialty']


class AuthorDetailSerializer(serializers.ModelSerializer):
    """نمایش کامل نویسنده"""
    articles_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Author
        fields = [
            'id', 'full_name', 'avatar', 'bio', 'specialty',
            'email', 'website', 'linkedin', 'articles_count'
        ]


class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    articles_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            'id', 'name', 'slug', 'icon', 'image', 'description',
            'parent', 'children', 'articles_count'
        ]

    def get_children(self, obj):
        children = obj.children.filter(is_active=True)
        return CategorySerializer(children, many=True).data

    def get_articles_count(self, obj):
        return obj.articles.filter(status='published').count()


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ['id', 'name', 'slug']


class ArticleListSerializer(serializers.ModelSerializer):
    """لیست مقالات"""
    author = AuthorMiniSerializer(read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = [
            'id', 'title', 'slug', 'author', 'category_name',
            'tags', 'cover_image', 'summary', 'reading_time',
            'is_featured', 'views_count', 'published_at', 'is_bookmarked'
        ]

    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return ArticleBookmark.objects.filter(
                user=request.user, article=obj
            ).exists()
        return False


class ArticleDetailSerializer(serializers.ModelSerializer):
    """جزئیات مقاله"""
    author = AuthorDetailSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    is_bookmarked = serializers.SerializerMethodField()
    related_articles = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = [
            'id', 'title', 'slug', 'author', 'category',
            'tags', 'cover_image', 'summary', 'content',
            'reading_time', 'is_featured', 'views_count',
            'published_at', 'created_at', 'is_bookmarked',
            'related_articles'
        ]

    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return ArticleBookmark.objects.filter(
                user=request.user, article=obj
            ).exists()
        return False

    def get_related_articles(self, obj):
        """مقالات مرتبط بر اساس دسته‌بندی و تگ‌ها"""
        related = Article.objects.filter(
            status='published',
            category=obj.category
        ).exclude(id=obj.id)[:4]
        return ArticleListSerializer(
            related, many=True, context=self.context
        ).data


class ArticleBookmarkSerializer(serializers.ModelSerializer):
    article = ArticleListSerializer(read_only=True)

    class Meta:
        model = ArticleBookmark
        fields = ['id', 'article', 'created_at']
