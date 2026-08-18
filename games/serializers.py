from rest_framework import serializers

from .models import GameScore,Game2048BestScore


class GameScoreCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GameScore
        fields = [
            'id',
            'score',
            'best_tile',
            'moves',
            'duration_seconds',
            'board_snapshot',
            'completed',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def validate_score(self, value):
        if value < 0:
            raise serializers.ValidationError('امتیاز نمی‌تواند منفی باشد.')
        return value

    def validate_best_tile(self, value):
        if value < 0:
            raise serializers.ValidationError('بزرگ‌ترین عدد نمی‌تواند منفی باشد.')
        return value

    def validate_moves(self, value):
        if value < 0:
            raise serializers.ValidationError('تعداد حرکت نمی‌تواند منفی باشد.')
        return value

    def validate_duration_seconds(self, value):
        if value < 0:
            raise serializers.ValidationError('مدت زمان نمی‌تواند منفی باشد.')
        return value

    def validate_board_snapshot(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError('وضعیت صفحه باید به صورت لیست ارسال شود.')

        if len(value) != 16:
            raise serializers.ValidationError('وضعیت صفحه باید دقیقاً شامل ۱۶ خانه باشد.')

        for item in value:
            if not isinstance(item, int):
                raise serializers.ValidationError('تمام خانه‌های صفحه باید عدد باشند.')

            if item < 0:
                raise serializers.ValidationError('مقدار خانه‌ها نمی‌تواند منفی باشد.')

            if item != 0 and (item & (item - 1)) != 0:
                raise serializers.ValidationError('مقادیر صفحه باید صفر یا توان‌های ۲ باشند.')

        return value

    def validate(self, attrs):
        board = attrs.get('board_snapshot', [])
        best_tile = attrs.get('best_tile', 0)

        if board and best_tile < max(board):
            raise serializers.ValidationError({
                'best_tile': 'بزرگ‌ترین کاشی نمی‌تواند از مقادیر صفحه کوچک‌تر باشد.'
            })

        return attrs

    def create(self, validated_data):
        request = self.context['request']

        return GameScore.objects.create(
            user=request.user,
            game_slug=GameScore.GAME_2048,
            **validated_data
        )



    def create(self, validated_data):
        request = self.context['request']

        return GameScore.objects.create(
            user=request.user,
            game_slug=GameScore.GAME_2048,
            **validated_data
        )


class GameScoreListSerializer(serializers.ModelSerializer):
    username = serializers.SerializerMethodField()
    user_full_name = serializers.SerializerMethodField()

    class Meta:
        model = GameScore
        fields = [
            'id',
            'username',
            'user_full_name',
            'score',
            'best_tile',
            'moves',
            'duration_seconds',
            'completed',
            'created_at',
        ]

    def get_username(self, obj):
        return getattr(obj.user, 'username', '')

    def get_user_full_name(self, obj):
        full_name = ''

        if hasattr(obj.user, 'get_full_name'):
            full_name = obj.user.get_full_name()

        return full_name or getattr(obj.user, 'username', 'کاربر')

class Game2048ScoreSubmitSerializer(serializers.Serializer):
    score = serializers.IntegerField(min_value=0)
    max_tile = serializers.IntegerField(min_value=0)


class Game2048LeaderboardSerializer(serializers.ModelSerializer):
    rank = serializers.IntegerField(read_only=True)
    phone = serializers.SerializerMethodField()
    display_name = serializers.CharField(source='user.display_name', read_only=True)

    class Meta:
        model = Game2048BestScore
        fields = ['rank', 'phone', 'display_name', 'score', 'max_tile', 'updated_at']

    def get_phone(self, obj):
        phone = obj.user.phone
        return f'{phone[:4]}***{phone[-4:]}'
