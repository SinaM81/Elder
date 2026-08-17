from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Q, F

from accounts.services import mark_user_activity

from .models import Author, Category, Tag, Article, ArticleBookmark
from .serializers import (
    AuthorDetailSerializer, CategorySerializer, TagSerializer,
    ArticleListSerializer, ArticleDetailSerializer,
    ArticleBookmarkSerializer
)


# ─── نویسندگان ───
class AuthorListView(generics.ListAPIView):
    """لیست نویسندگان"""
    serializer_class = AuthorDetailSerializer
    permission_classes = [AllowAny]
    queryset = Author.objects.filter(is_active=True)


class AuthorDetailView(generics.RetrieveAPIView):
    """جزئیات نویسنده"""
    serializer_class = AuthorDetailSerializer
    permission_classes = [AllowAny]
    queryset = Author.objects.filter(is_active=True)


class AuthorArticlesView(generics.ListAPIView):
    """مقالات یک نویسنده"""
    serializer_class = ArticleListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Article.objects.filter(
            author_id=self.kwargs['pk'],
            status='published'
        )


# ─── دسته‌بندی و برچسب ───
class CategoryListView(generics.ListAPIView):
    """لیست دسته‌بندی‌ها (فقط والدها)"""
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Category.objects.filter(is_active=True, parent=None)


class TagListView(generics.ListAPIView):
    """لیست برچسب‌ها"""
    serializer_class = TagSerializer
    permission_classes = [AllowAny]
    queryset = Tag.objects.all()


# ─── مقالات ───
class ArticleListView(generics.ListAPIView):
    """لیست مقالات با فیلتر و جستجو"""
    serializer_class = ArticleListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Article.objects.filter(status='published')

        # جستجو
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(summary__icontains=search) |
                Q(content__icontains=search)
            )

        # فیلتر دسته‌بندی
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category__slug=category)

        # فیلتر برچسب
        tag = self.request.query_params.get('tag')
        if tag:
            queryset = queryset.filter(tags__slug=tag)

        # فیلتر نویسنده
        author = self.request.query_params.get('author')
        if author:
            queryset = queryset.filter(author_id=author)

        # فقط ویژه‌ها
        featured = self.request.query_params.get('featured')
        if featured == 'true':
            queryset = queryset.filter(is_featured=True)

        # مرتب‌سازی
        ordering = self.request.query_params.get('ordering', '-published_at')
        if ordering in ['-published_at', '-views_count', 'title']:
            queryset = queryset.order_by(ordering)

        return queryset.distinct()


class ArticleDetailView(generics.RetrieveAPIView):
    """جزئیات مقاله + افزایش بازدید"""
    serializer_class = ArticleDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return Article.objects.filter(status='published')

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # افزایش بازدید
        Article.objects.filter(pk=instance.pk).update(
            views_count=F('views_count') + 1
        )

        if request.user.is_authenticated:
            mark_user_activity(request.user, 'article')

        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class FeaturedArticlesView(generics.ListAPIView):
    """مقالات ویژه"""
    serializer_class = ArticleListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Article.objects.filter(
            status='published',
            is_featured=True
        )[:6]


# ─── ذخیره مقالات ───
class BookmarkListView(generics.ListAPIView):
    """لیست مقالات ذخیره شده"""
    serializer_class = ArticleBookmarkSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ArticleBookmark.objects.filter(user=self.request.user)


class BookmarkToggleView(APIView):
    """ذخیره / حذف از ذخیره‌ها"""
    permission_classes = [IsAuthenticated]

    def post(self, request, article_id):
        try:
            article = Article.objects.get(pk=article_id, status='published')
        except Article.DoesNotExist:
            return Response(
                {'detail': 'مقاله یافت نشد.'},
                status=status.HTTP_404_NOT_FOUND
            )

        bookmark, created = ArticleBookmark.objects.get_or_create(
            user=request.user,
            article=article
        )

        if not created:
            bookmark.delete()
            return Response({
                'detail': 'از ذخیره‌ها حذف شد.',
                'is_bookmarked': False
            })

        return Response({
            'detail': 'ذخیره شد.',
            'is_bookmarked': True
        }, status=status.HTTP_201_CREATED)
