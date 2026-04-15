# reminiscence/serializers.py

from rest_framework import serializers
from .models import Memory, NostalgiaPlaylist, NostalgicMedia, MediaLike


# ───────────────────────────────────────
# خاطرات شخصی
# ───────────────────────────────────────
class MemoryListSerializer(serializers.ModelSerializer):
    """نمایش خلاصه خاطرات در لیست"""
    mood_display = serializers.CharField(source='get_mood_display', read_only=True)
    type_display = serializers.CharField(source='get_memory_type_display', read_only=True)

    class Meta:
        model = Memory
        fields = [
            'id', 'title', 'memory_type', 'type_display',
            'mood', 'mood_display', 'memory_date', 'location',
            'is_favorite', 'image', 'created_at'
        ]


class MemoryDetailSerializer(serializers.ModelSerializer):
    """نمایش کامل و ویرایش خاطره"""
    mood_display = serializers.CharField(source='get_mood_display', read_only=True)
    type_display = serializers.CharField(source='get_memory_type_display', read_only=True)

    class Meta:
        model = Memory
        fields = [
            'id', 'title', 'memory_type', 'type_display',
            'text_content', 'image', 'audio',
            'memory_date', 'location', 'people_involved',
            'mood', 'mood_display', 'tags',
            'is_favorite', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']

    def validate(self, data):
        """اعتبارسنجی: حداقل یک نوع محتوا باید وجود داشته باشد"""
        memory_type = data.get('memory_type', '')
        text_content = data.get('text_content', '')
        image = data.get('image')
        audio = data.get('audio')

        # در حالت ویرایش، مقادیر فعلی رو هم چک کن
        if self.instance:
            if not text_content and not image and not audio:
                text_content = self.instance.text_content
                image = image or self.instance.image
                audio = audio or self.instance.audio

        if memory_type == 'text' and not text_content:
            raise serializers.ValidationError({
                'text_content': 'برای خاطره متنی، لطفاً متن خاطره را وارد کنید.'
            })
        if memory_type == 'image' and not image:
            raise serializers.ValidationError({
                'image': 'برای خاطره تصویری، لطفاً یک تصویر آپلود کنید.'
            })
        if memory_type == 'audio' and not audio:
            raise serializers.ValidationError({
                'audio': 'برای خاطره صوتی، لطفاً یک فایل صوتی آپلود کنید.'
            })

        return data


class MemoryCreateSerializer(serializers.ModelSerializer):
    """ساخت خاطره جدید"""

    class Meta:
        model = Memory
        fields = [
            'title', 'memory_type',
            'text_content', 'image', 'audio',
            'memory_date', 'location', 'people_involved',
            'mood', 'tags', 'is_favorite'
        ]

    def validate(self, data):
        memory_type = data.get('memory_type', 'text')
        if memory_type == 'text' and not data.get('text_content'):
            raise serializers.ValidationError({
                'text_content': 'برای خاطره متنی، متن خاطره الزامی است.'
            })
        if memory_type == 'image' and not data.get('image'):
            raise serializers.ValidationError({
                'image': 'برای خاطره تصویری، آپلود تصویر الزامی است.'
            })
        if memory_type == 'audio' and not data.get('audio'):
            raise serializers.ValidationError({
                'audio': 'برای خاطره صوتی، آپلود فایل صوتی الزامی است.'
            })
        return data

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


# ───────────────────────────────────────
# محتوای نوستالژیک
# ───────────────────────────────────────
class NostalgicMediaSerializer(serializers.ModelSerializer):
    """نمایش محتوای نوستالژیک"""
    type_display = serializers.CharField(source='get_media_type_display', read_only=True)
    like_count = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()

    class Meta:
        model = NostalgicMedia
        fields = [
            'id', 'title', 'media_type', 'type_display',
            'description', 'file', 'thumbnail', 'external_url',
            'artist', 'year', 'duration',
            'like_count', 'is_liked'
        ]

    def get_like_count(self, obj):
        return obj.likes.count()

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(user=request.user).exists()
        return False


# ───────────────────────────────────────
# پلی‌لیست‌ها
# ───────────────────────────────────────
class PlaylistListSerializer(serializers.ModelSerializer):
    """نمایش خلاصه پلی‌لیست در لیست"""
    media_count = serializers.SerializerMethodField()

    class Meta:
        model = NostalgiaPlaylist
        fields = [
            'id', 'name', 'description', 'cover_image',
            'decade', 'media_count'
        ]

    def get_media_count(self, obj):
        return obj.media_items.filter(is_active=True).count()


class PlaylistDetailSerializer(serializers.ModelSerializer):
    """نمایش کامل پلی‌لیست با محتوای داخلش"""
    media_items = serializers.SerializerMethodField()
    media_count = serializers.SerializerMethodField()

    class Meta:
        model = NostalgiaPlaylist
        fields = [
            'id', 'name', 'description', 'cover_image',
            'decade', 'media_count', 'media_items'
        ]

    def get_media_items(self, obj):
        active_items = obj.media_items.filter(is_active=True)
        return NostalgicMediaSerializer(
            active_items, many=True, context=self.context
        ).data

    def get_media_count(self, obj):
        return obj.media_items.filter(is_active=True).count()


# ───────────────────────────────────────
# لایک
# ───────────────────────────────────────
class MediaLikeSerializer(serializers.ModelSerializer):
    media_title = serializers.CharField(source='media.title', read_only=True)

    class Meta:
        model = MediaLike
        fields = ['id', 'media', 'media_title', 'created_at']
        read_only_fields = ['created_at']

    def validate_media(self, value):
        if not value.is_active:
            raise serializers.ValidationError('این محتوا غیرفعال است.')
        return value

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        # جلوگیری از لایک تکراری
        like, created = MediaLike.objects.get_or_create(
            user=validated_data['user'],
            media=validated_data['media']
        )
        if not created:
            raise serializers.ValidationError('شما قبلاً این محتوا را لایک کرده‌اید.')
        return like
