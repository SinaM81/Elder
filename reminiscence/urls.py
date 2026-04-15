# reminiscence/urls.py

from django.urls import path
from . import views

app_name = 'reminiscence'

urlpatterns = [
    # ── خاطرات شخصی ──
    path('memories/', views.MemoryListCreateView.as_view(), name='memory-list-create'),
    path('memories/<int:pk>/', views.MemoryDetailView.as_view(), name='memory-detail'),
    path('memories/<int:pk>/favorite/', views.MemoryToggleFavoriteView.as_view(), name='memory-toggle-favorite'),
    path('memories/stats/', views.MemoryStatsView.as_view(), name='memory-stats'),

    # ── پلی‌لیست‌های نوستالژیک ──
    path('playlists/', views.PlaylistListView.as_view(), name='playlist-list'),
    path('playlists/<int:pk>/', views.PlaylistDetailView.as_view(), name='playlist-detail'),

    # ── محتوای نوستالژیک ──
    path('media/', views.NostalgicMediaListView.as_view(), name='media-list'),
    path('media/<int:pk>/', views.NostalgicMediaDetailView.as_view(), name='media-detail'),

    # ── لایک ──
    path('media/<int:media_id>/like/', views.MediaLikeToggleView.as_view(), name='media-like-toggle'),
    path('liked/', views.UserLikedMediaView.as_view(), name='user-liked-media'),
]
