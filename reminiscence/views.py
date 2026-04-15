# reminiscence/views.py

from rest_framework import generics, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404

from .models import Memory, NostalgiaPlaylist, NostalgicMedia, MediaLike
from .serializers import (
    MemoryListSerializer,
    MemoryDetailSerializer,
    MemoryCreateSerializer,
    PlaylistListSerializer,
    PlaylistDetailSerializer,
    NostalgicMediaSerializer,
    MediaLikeSerializer,
)


# ═══════════════════════════════════════
# خاطرات شخصی
# ═══════════════════════════════════════

class MemoryListCreateView(generics.ListCreateAPIView):
    """
    GET  → لیست خاطرات کاربر (با فیلتر و جستجو)
    POST → ثبت خاطره جدید
    """
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'text_content', 'tags', 'location', 'people_involved']
    ordering_fields = ['created_at', 'memory_date', 'is_favorite']

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return MemoryCreateSerializer
        return MemoryListSerializer

    def get_queryset(self):
        qs = Memory.objects.filter(user=self.request.user)

        # فیلتر بر اساس نوع خاطره
        memory_type = self.request.query_params.get('type')
        if memory_type:
            qs = qs.filter(memory_type=memory_type)

        # فیلتر بر اساس حس و حال
        mood = self.request.query_params.get('mood')
        if mood:
            qs = qs.filter(mood=mood)

        # فقط خاطرات محبوب
        favorites = self.request.query_params.get('favorites')
        if favorites == 'true':
            qs = qs.filter(is_favorite=True)

        return qs


class MemoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    → جزئیات یک خاطره
    PUT    → ویرایش کامل خاطره
    PATCH  → ویرایش جزئی خاطره
    DELETE → حذف خاطره
    """
    permission_classes = [IsAuthenticated]
    serializer_class = MemoryDetailSerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Memory.objects.filter(user=self.request.user)


class MemoryToggleFavoriteView(APIView):
    """تغییر وضعیت محبوب بودن خاطره"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        memory = get_object_or_404(Memory, pk=pk, user=request.user)
        memory.is_favorite = not memory.is_favorite
        memory.save()
        return Response({
            'id': memory.id,
            'is_favorite': memory.is_favorite,
            'message': 'به علاقه‌مندی‌ها اضافه شد ⭐' if memory.is_favorite
                       else 'از علاقه‌مندی‌ها حذف شد'
        })


class MemoryStatsView(APIView):
    """آمار خاطرات کاربر"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        memories = Memory.objects.filter(user=request.user)
        return Response({
            'total': memories.count(),
            'text_count': memories.filter(memory_type='text').count(),
            'image_count': memories.filter(memory_type='image').count(),
            'audio_count': memories.filter(memory_type='audio').count(),
            'favorites_count': memories.filter(is_favorite=True).count(),
            'mood_stats': {
                'very_happy': memories.filter(mood='very_happy').count(),
                'happy': memories.filter(mood='happy').count(),
                'neutral': memories.filter(mood='neutral').count(),
                'sad': memories.filter(mood='sad').count(),
                'nostalgic': memories.filter(mood='nostalgic').count(),
            }
        })


# ═══════════════════════════════════════
# پلی‌لیست‌های نوستالژیک
# ═══════════════════════════════════════

class PlaylistListView(generics.ListAPIView):
    """
    GET → لیست پلی‌لیست‌های فعال
    فیلتر: ?decade=دهه ۵۰
    """
    serializer_class = PlaylistListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = NostalgiaPlaylist.objects.filter(is_active=True)

        decade = self.request.query_params.get('decade')
        if decade:
            qs = qs.filter(decade__icontains=decade)

        return qs


class PlaylistDetailView(generics.RetrieveAPIView):
    """
    GET → جزئیات پلی‌لیست + لیست محتوای داخلش
    """
    serializer_class = PlaylistDetailSerializer
    permission_classes = [AllowAny]
    queryset = NostalgiaPlaylist.objects.filter(is_active=True)


# ═══════════════════════════════════════
# محتوای نوستالژیک
# ═══════════════════════════════════════

class NostalgicMediaListView(generics.ListAPIView):
    """
    GET → لیست تمام محتوای نوستالژیک فعال
    فیلتر: ?type=music  |  ?playlist=3  |  ?search=ویگن
    """
    serializer_class = NostalgicMediaSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'artist', 'description']

    def get_queryset(self):
        qs = NostalgicMedia.objects.filter(is_active=True)

        media_type = self.request.query_params.get('type')
        if media_type:
            qs = qs.filter(media_type=media_type)

        playlist_id = self.request.query_params.get('playlist')
        if playlist_id:
            qs = qs.filter(playlist_id=playlist_id)

        return qs


class NostalgicMediaDetailView(generics.RetrieveAPIView):
    """GET → جزئیات یک محتوای نوستالژیک"""
    serializer_class = NostalgicMediaSerializer
    permission_classes = [AllowAny]
    queryset = NostalgicMedia.objects.filter(is_active=True)


# ═══════════════════════════════════════
# لایک محتوا
# ═══════════════════════════════════════

class MediaLikeToggleView(APIView):
    """لایک / آنلایک محتوای نوستالژیک (Toggle)"""
    permission_classes = [IsAuthenticated]

    def post(self, request, media_id):
        media = get_object_or_404(NostalgicMedia, pk=media_id, is_active=True)
        like, created = MediaLike.objects.get_or_create(
            user=request.user,
            media=media
        )

        if not created:
            # قبلاً لایک کرده → حذف لایک
            like.delete()
            return Response({
                'status': 'unliked',
                'like_count': media.likes.count(),
                'message': 'لایک برداشته شد'
            })

        return Response({
            'status': 'liked',
            'like_count': media.likes.count(),
            'message': 'لایک شد ❤'
        }, status=status.HTTP_201_CREATED)


class UserLikedMediaView(generics.ListAPIView):
    """لیست محتوایی که کاربر لایک کرده"""
    serializer_class = NostalgicMediaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        liked_ids = MediaLike.objects.filter(
            user=self.request.user
        ).values_list('media_id', flat=True)
        return NostalgicMedia.objects.filter(id__in=liked_ids, is_active=True)
