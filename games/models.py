from django.conf import settings
from django.db import models


class GameScore(models.Model):
    GAME_2048 = '2048'

    GAME_CHOICES = (
        (GAME_2048, '2048'),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='game_scores'
    )

    game_slug = models.CharField(
        max_length=50,
        choices=GAME_CHOICES,
        default=GAME_2048,
        db_index=True
    )

    score = models.PositiveIntegerField(default=0)
    best_tile = models.PositiveIntegerField(default=0)
    moves = models.PositiveIntegerField(default=0)
    duration_seconds = models.PositiveIntegerField(default=0)
    board_snapshot = models.JSONField(default=list, blank=True)
    completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-score', '-best_tile', 'duration_seconds']
        indexes = [
            models.Index(fields=['game_slug', '-score']),
            models.Index(fields=['user', 'game_slug']),
        ]

    def __str__(self):
        return f'{self.user} - {self.game_slug} - {self.score}'


class Game2048BestScore(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='game_2048_best_score'
    )

    score = models.PositiveIntegerField(default=0)
    max_tile = models.PositiveIntegerField(default=0)
    moves = models.PositiveIntegerField(default=0)
    duration_seconds = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-score', '-max_tile', 'duration_seconds']

    def __str__(self):
        return f'{self.user.phone} - {self.score}'
