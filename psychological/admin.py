from django.contrib import admin
from .models import (
    PsychologicalTest, Question, AnswerOption,
    ScoreInterpretation, TestResult, UserAnswer
)


class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1
    fields = ('order', 'text', 'polarity', 'help_text')


class AnswerOptionInline(admin.TabularInline):
    model = AnswerOption
    extra = 2
    fields = ('order', 'text', 'value')


class ScoreInterpretationInline(admin.TabularInline):
    model = ScoreInterpretation
    extra = 1
    fields = ('min_score', 'max_score', 'severity', 'title', 'color')


@admin.register(PsychologicalTest)
class PsychologicalTestAdmin(admin.ModelAdmin):
    list_display = ('title', 'questions_count', 'duration_minutes', 'is_active', 'order')
    list_filter = ('is_active',)
    search_fields = ('title', 'description')
    prepopulated_fields = {'slug': ('title',)}
    list_editable = ('is_active', 'order')
    inlines = [QuestionInline, ScoreInterpretationInline]

    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('title', 'slug', 'icon', 'order')
        }),
        ('محتوا', {
            'fields': ('description', 'instruction', 'duration_minutes')
        }),
        ('وضعیت', {
            'fields': ('is_active',)
        }),
    )


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('test', 'order', 'text_preview', 'polarity')
    list_filter = ('test', 'polarity')
    search_fields = ('text',)
    inlines = [AnswerOptionInline]

    def text_preview(self, obj):
        return obj.text[:60] + '...' if len(obj.text) > 60 else obj.text
    text_preview.short_description = 'متن سوال'


@admin.register(AnswerOption)
class AnswerOptionAdmin(admin.ModelAdmin):
    list_display = ('question', 'text', 'value', 'order')
    list_filter = ('question__test',)
    search_fields = ('text', 'question__text')


@admin.register(ScoreInterpretation)
class ScoreInterpretationAdmin(admin.ModelAdmin):
    list_display = ('test', 'min_score', 'max_score', 'severity', 'title', 'color')
    list_filter = ('test', 'severity')
    search_fields = ('title', 'description')


class UserAnswerInline(admin.TabularInline):
    model = UserAnswer
    extra = 0
    readonly_fields = ('question', 'selected_option', 'score')
    can_delete = False


@admin.register(TestResult)
class TestResultAdmin(admin.ModelAdmin):
    list_display = (
        'user', 'test', 'total_score', 'interpretation',
        'completed_at', 'duration_seconds'
    )
    list_filter = ('test', 'interpretation__severity', 'completed_at')
    search_fields = ('user__display_name', 'user__phone')
    readonly_fields = ('total_score', 'interpretation', 'completed_at')
    inlines = [UserAnswerInline]

    fieldsets = (
        ('اطلاعات تست', {
            'fields': ('user', 'test', 'completed_at', 'duration_seconds')
        }),
        ('نتیجه', {
            'fields': ('total_score', 'interpretation')
        }),
    )


@admin.register(UserAnswer)
class UserAnswerAdmin(admin.ModelAdmin):
    list_display = ('test_result', 'question', 'selected_option', 'score')
    list_filter = ('test_result__test', 'question__polarity')
    search_fields = ('test_result__user__display_name',)
    readonly_fields = ('score',)
