from django.urls import path

from .views import (
    Leaderboard2048View,
    My2048ScoresView,
    Submit2048ScoreView,
    Game2048ScoreView,
    Game2048LeaderboardView
)

urlpatterns = [
    path('2048/scores/', Submit2048ScoreView.as_view(), name='game-2048-submit-score'),
    path('2048/leaderboard/', Leaderboard2048View.as_view(), name='game-2048-leaderboard'),
    path('2048/my-scores/', My2048ScoresView.as_view(), name='game-2048-my-scores'),
    path('2048/score/', Game2048ScoreView.as_view(), name='game-2048-score'),
    path('2048/leaderboard/', Game2048LeaderboardView.as_view(), name='game-2048-leaderboard'),
]
