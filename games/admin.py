from django.contrib import admin
from .models import (
    CardTheme, Card, MemoryMatchResult,
    ProverbCategory, ProverbQuestion, ProverbQuizResult, ProverbUserAnswer
)


# ──────────── Memory Match ────────────

class CardInline(admin.TabularInline):
    model = Card
    extra = 2


@admin.register(CardTheme)
class CardThemeAdmin(admin.ModelAdmin):
    list_display = ['title', 'slug', 'is_active', 'card_count', 'order']
    list_editable = ['is_active', 'order']
    prepopulated_fields = {'slug': ('title',)}
    inlines = [CardInline]

    def card_count(self, obj):
        return obj.cards.count()
    card_count.short_description = "تعداد کارت"


@admin.register(MemoryMatchResult)
class MemoryMatchResultAdmin(admin.ModelAdmin):
    list_display = ['user', 'theme', 'difficulty', 'moves', 'time_seconds', 'score', 'played_at']
    list_filter = ['difficulty', 'theme', 'played_at']
    search_fields = ['user__username', 'user__first_name']
    readonly_fields = ['score']


# ──────────── Proverb Quiz ────────────

@admin.register(ProverbCategory)
class ProverbCategoryAdmin(admin.ModelAdmin):
    list_display = ['icon', 'title', 'slug', 'is_active', 'question_count', 'order']
    list_editable = ['is_active', 'order']
    prepopulated_fields = {'slug': ('title',)}

    def question_count(self, obj):
        return obj.questions.count()
    question_count.short_description = "تعداد سوال"


@admin.register(ProverbQuestion)
class ProverbQuestionAdmin(admin.ModelAdmin):
    list_display = ['short_text', 'category', 'difficulty', 'correct_option', 'is_active']
    list_filter = ['category', 'difficulty', 'is_active']
    search_fields = ['question_text', 'option_1', 'option_2', 'option_3', 'option_4']
    list_editable = ['is_active']

    def short_text(self, obj):
        return obj.question_text[:60]
    short_text.short_description = "متن سوال"


class ProverbUserAnswerInline(admin.TabularInline):
    model = ProverbUserAnswer
    extra = 0
    readonly_fields = ['question', 'selected_option', 'is_correct']


@admin.register(ProverbQuizResult)
class ProverbQuizResultAdmin(admin.ModelAdmin):
    list_display = ['user', 'category', 'correct_answers', 'total_questions', 'score', 'played_at']
    list_filter = ['category', 'played_at']
    search_fields = ['user__username']
    readonly_fields = ['score', 'wrong_answers']
    inlines = [ProverbUserAnswerInline]
