from rest_framework import serializers
from .models import (
    CardTheme, Card, MemoryMatchResult, PAIR_COUNTS,
    ProverbCategory, ProverbQuestion, ProverbQuizResult, ProverbUserAnswer
)


# ──────────── Memory Match ────────────

class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Card
        fields = ['id', 'title', 'image']


class CardThemeListSerializer(serializers.ModelSerializer):
    card_count = serializers.SerializerMethodField()

    class Meta:
        model = CardTheme
        fields = ['id', 'title', 'slug', 'icon', 'card_count']

    def get_card_count(self, obj):
        return obj.cards.count()


class CardThemeDetailSerializer(serializers.ModelSerializer):
    cards = CardSerializer(many=True, read_only=True)

    class Meta:
        model = CardTheme
        fields = ['id', 'title', 'slug', 'icon', 'cards']


class MemoryMatchSubmitSerializer(serializers.Serializer):
    """سریالایزر برای ارسال نتیجه بازی از فرانت"""
    theme_id = serializers.IntegerField()
    difficulty = serializers.ChoiceField(choices=['easy', 'medium', 'hard'])
    moves = serializers.IntegerField(min_value=1)
    time_seconds = serializers.IntegerField(min_value=1)
    is_completed = serializers.BooleanField(default=True)

    def validate_theme_id(self, value):
        if not CardTheme.objects.filter(id=value, is_active=True).exists():
            raise serializers.ValidationError("تم انتخابی معتبر نیست.")
        return value


class MemoryMatchResultSerializer(serializers.ModelSerializer):
    theme_title = serializers.CharField(source='theme.title', read_only=True)

    class Meta:
        model = MemoryMatchResult
        fields = [
            'id', 'theme', 'theme_title', 'difficulty',
            'total_pairs', 'moves', 'time_seconds',
            'score', 'is_completed', 'played_at'
        ]
        read_only_fields = ['score', 'total_pairs']


# ──────────── Proverb Quiz ────────────

class ProverbCategorySerializer(serializers.ModelSerializer):
    question_count = serializers.SerializerMethodField()

    class Meta:
        model = ProverbCategory
        fields = ['id', 'title', 'slug', 'icon', 'question_count']

    def get_question_count(self, obj):
        return obj.questions.filter(is_active=True).count()


class ProverbQuestionSerializer(serializers.ModelSerializer):
    """سوال بدون نمایش جواب صحیح (برای فرانت)"""
    options = serializers.SerializerMethodField()

    class Meta:
        model = ProverbQuestion
        fields = ['id', 'question_text', 'hint', 'options', 'difficulty']

    def get_options(self, obj):
        return [
            {'number': 1, 'text': obj.option_1},
            {'number': 2, 'text': obj.option_2},
            {'number': 3, 'text': obj.option_3},
            {'number': 4, 'text': obj.option_4},
        ]


class AnswerItemSerializer(serializers.Serializer):
    """هر آیتم پاسخ"""
    question_id = serializers.IntegerField()
    selected_option = serializers.IntegerField(min_value=1, max_value=4)


class ProverbQuizSubmitSerializer(serializers.Serializer):
    """ارسال کل پاسخ‌ها یکجا"""
    category_id = serializers.IntegerField(required=False, allow_null=True)
    answers = AnswerItemSerializer(many=True)
    time_seconds = serializers.IntegerField(min_value=0, required=False)

    def validate_answers(self, value):
        if len(value) == 0:
            raise serializers.ValidationError("حداقل یک پاسخ لازم است.")
        # بررسی تکراری نبودن سوالات
        question_ids = [a['question_id'] for a in value]
        if len(question_ids) != len(set(question_ids)):
            raise serializers.ValidationError("پاسخ تکراری برای یک سوال.")
        return value


class ProverbQuizResultSerializer(serializers.ModelSerializer):
    category_title = serializers.CharField(source='category.title', read_only=True)
    answers = serializers.SerializerMethodField()

    class Meta:
        model = ProverbQuizResult
        fields = [
            'id', 'category', 'category_title',
            'total_questions', 'correct_answers', 'wrong_answers',
            'score', 'time_seconds', 'played_at', 'answers'
        ]

    def get_answers(self, obj):
        return obj.answers.values(
            'question__question_text',
            'selected_option',
            'is_correct'
        )
