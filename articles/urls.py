from django.urls import path
from . import views

app_name = 'articles'

urlpatterns = [
    # نویسندگان
    path('authors/', views.AuthorListView.as_view(), name='author-list'),
    path('authors/<int:pk>/', views.AuthorDetailView.as_view(), name='author-detail'),
    path('authors/<int:pk>/articles/', views.AuthorArticlesView.as_view(), name='author-articles'),

    # دسته‌بندی و برچسب
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    path('tags/', views.TagListView.as_view(), name='tag-list'),

    # مقالات
    path('', views.ArticleListView.as_view(), name='article-list'),
    path('featured/', views.FeaturedArticlesView.as_view(), name='featured-articles'),
    path('<slug:slug>/', views.ArticleDetailView.as_view(), name='article-detail'),

    # ذخیره
    path('bookmarks/list/', views.BookmarkListView.as_view(), name='bookmark-list'),
    path('bookmarks/<int:article_id>/toggle/', views.BookmarkToggleView.as_view(), name='bookmark-toggle'),
]
