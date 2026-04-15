# diet/views.py

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q

from .models import ArticleCategory, Article, DietPlan, Bookmark
from .serializers import (
    ArticleCategorySerializer,
    ArticleListSerializer,
    ArticleDetailSerializer,
    DietPlanListSerializer,
    DietPlanDetailSerializer,
    BookmarkSerializer,
)


# ───────────────────────────────────────
# دسته‌بندی مقالات
# ───────────────────────────────────────
class CategoryListView(generics.ListAPIView):
    """
    GET /api/diet/categories/
    لیست همه دسته‌بندی‌های فعال
    """
    serializer_class = ArticleCategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return ArticleCategory.objects.filter(is_active=True)


# ───────────────────────────────────────
# لیست مقالات
# ───────────────────────────────────────
class ArticleListView(generics.ListAPIView):
    """
    GET /api/diet/articles/
    GET /api/diet/articles/?category=diabetes
    GET /api/diet/articles/?search=فشار خون
    GET /api/diet/articles/?featured=true
    GET /api/diet/articles/?suitable_for=diabetes,heart
    """
    serializer_class = ArticleListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = Article.objects.filter(is_published=True).select_related('category')

        # فیلتر بر اساس دسته‌بندی (slug)
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category__slug=category)

        # جستجو در عنوان و خلاصه
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(summary__icontains=search)
            )

        # فقط مقالات ویژه
        featured = self.request.query_params.get('featured')
        if featured == 'true':
            qs = qs.filter(is_featured=True)

        # فیلتر بر اساس بیماری
        suitable_for = self.request.query_params.get('suitable_for')
        if suitable_for:
            conditions = Q()
            for condition in suitable_for.split(','):
                condition = condition.strip()
                if condition == 'diabetes':
                    conditions |= Q(suitable_for_diabetes=True)
                elif condition == 'heart':
                    conditions |= Q(suitable_for_heart=True)
                elif condition == 'blood_pressure':
                    conditions |= Q(suitable_for_blood_pressure=True)
                elif condition == 'alzheimer':
                    conditions |= Q(suitable_for_alzheimer=True)
            qs = qs.filter(conditions)

        return qs


# ───────────────────────────────────────
# جزئیات مقاله
# ───────────────────────────────────────
class ArticleDetailView(generics.RetrieveAPIView):
    """
    GET /api/diet/articles/<slug>/
    نمایش جزئیات مقاله + افزایش بازدید
    """
    serializer_class = ArticleDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return Article.objects.filter(is_published=True)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # افزایش شمارنده بازدید
        instance.view_count += 1
        instance.save(update_fields=['view_count'])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


# ───────────────────────────────────────
# مقالات پیشنهادی بر اساس پروفایل سلامت
# ───────────────────────────────────────
class RecommendedArticlesView(generics.ListAPIView):
    """
    GET /api/diet/articles/recommended/
    مقالات متناسب با بیماری‌های کاربر
    """
    serializer_class = ArticleListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = Article.objects.filter(is_published=True)

        # بررسی پروفایل سلامت کاربر
        if hasattr(user, 'health_profile'):
            profile = user.health_profile
            conditions = Q()

            if profile.has_diabetes:
                conditions |= Q(suitable_for_diabetes=True)
            if profile.has_heart_disease:
                conditions |= Q(suitable_for_heart=True)
            if profile.has_alzheimer:
                conditions |= Q(suitable_for_alzheimer=True)

            if conditions:
                qs = qs.filter(conditions)
            else:
                # اگه بیماری خاصی نداره، مقالات ویژه رو نشون بده
                qs = qs.filter(is_featured=True)
        else:
            qs = qs.filter(is_featured=True)

        return qs[:10]


# ───────────────────────────────────────
# لیست رژیم‌های غذایی
# ───────────────────────────────────────
class DietPlanListView(generics.ListAPIView):
    """
    GET /api/diet/plans/
    GET /api/diet/plans/?target=diabetes
    GET /api/diet/plans/?duration=7day
    """
    serializer_class = DietPlanListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = DietPlan.objects.filter(is_published=True)

        target = self.request.query_params.get('target')
        if target:
            qs = qs.filter(target=target)

        duration = self.request.query_params.get('duration')
        if duration:
            qs = qs.filter(duration=duration)

        return qs


# ───────────────────────────────────────
# جزئیات رژیم غذایی (با وعده‌ها)
# ───────────────────────────────────────
class DietPlanDetailView(generics.RetrieveAPIView):
    """
    GET /api/diet/plans/<id>/
    """
    serializer_class = DietPlanDetailSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return DietPlan.objects.filter(is_published=True).prefetch_related('meals')


# ───────────────────────────────────────
# بوکمارک‌ها
# ───────────────────────────────────────
class BookmarkListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/diet/bookmarks/        → لیست بوکمارک‌های کاربر
    POST /api/diet/bookmarks/        → ذخیره بوکمارک جدید
    """
    serializer_class = BookmarkSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Bookmark.objects.filter(
            user=self.request.user
        ).select_related('article', 'diet_plan')


class BookmarkDeleteView(APIView):
    """
    DELETE /api/diet/bookmarks/<id>/  → حذف بوکمارک
    """
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            bookmark = Bookmark.objects.get(pk=pk, user=request.user)
            bookmark.delete()
            return Response(
                {'message': 'بوکمارک حذف شد.'},
                status=status.HTTP_204_NO_CONTENT
            )
        except Bookmark.DoesNotExist:
            return Response(
                {'error': 'بوکمارک یافت نشد.'},
                status=status.HTTP_404_NOT_FOUND
            )
