from django.contrib import admin

from .models import GameScore


@admin.register(GameScore)
class GameScoreAdmin(admin.ModelAdmin):
    list_display = [
        'id',
        'user',
        'game_slug',
        'score',
        'best_tile',
        'moves',
        'duration_seconds',
        'completed',
        'created_at',
    ]

    list_filter = [
        'game_slug',
        'completed',
        'created_at',
    ]

    search_fields = [
        'user__username',
        'user__first_name',
        'user__last_name',
    ]

    readonly_fields = [
        'created_at',
    ]
