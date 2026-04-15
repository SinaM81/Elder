from django.contrib import admin
from .models import MoodEntry, Activity, ThoughtRecord, WeeklySummary


@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'icon', 'is_default')
    list_filter = ('category', 'is_default')
    search_fields = ('name',)
    list_editable = ('is_default',)


@admin.register(MoodEntry)
class MoodEntryAdmin(admin.ModelAdmin):
    list_display = ('user', 'date', 'mood_score', 'sleep_quality', 'energy_level', 'anxiety_level')
    list_filter = ('mood_score', 'date', 'sleep_quality')
    search_fields = ('user__display_name', 'note')
    date_hierarchy = 'date'
    filter_horizontal = ('activities',)
    readonly_fields = ('created_at', 'time')


@admin.register(ThoughtRecord)
class ThoughtRecordAdmin(admin.ModelAdmin):
    list_display = ('user', 'emotion', 'emotion_intensity', 'thinking_trap', 'created_at')
    list_filter = ('thinking_trap', 'created_at')
    search_fields = ('user__display_name', 'situation', 'automatic_thought')
    readonly_fields = ('created_at',)


@admin.register(WeeklySummary)
class WeeklySummaryAdmin(admin.ModelAdmin):
    list_display = ('user', 'week_start', 'week_end', 'avg_mood', 'mood_trend', 'total_entries')
    list_filter = ('mood_trend', 'week_start')
    search_fields = ('user__display_name',)
    readonly_fields = ('created_at',)
