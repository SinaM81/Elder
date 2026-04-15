# diet/urls.py

from django.urls import path
from . import views

app_name = 'diet'

urlpatterns = [
    # دسته‌بندی‌ها
    path('categories/', views.CategoryListView.as_view(), name='category-list'),

    # مقالات
    path('articles/', views.ArticleListView.as_view(), name='article-list'),
    path('articles/recommended/', views.RecommendedArticlesView.as_view(), name='article-recommended'),
    path('articles/<slug:slug>/', views.ArticleDetailView.as_view(), name='article-detail'),

    # رژیم‌های غذایی
    path('plans/', views.DietPlanListView.as_view(), name='plan-list'),
    path('plans/<int:pk>/', views.DietPlanDetailView.as_view(), name='plan-detail'),

    # بوکمارک‌ها
    path('bookmarks/', views.BookmarkListCreateView.as_view(), name='bookmark-list'),
    path('bookmarks/<int:pk>/', views.BookmarkDeleteView.as_view(), name='bookmark-delete'),
]
