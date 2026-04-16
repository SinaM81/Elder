from django.urls import path
from . import views

urlpatterns = [

    # Memory Match
    path('memory/themes/', views.CardThemeListView.as_view()),
    path('memory/themes/<slug:slug>/', views.CardThemeDetailView.as_view()),
    path('memory/start/', views.start_memory_game),
    path('memory/submit/', views.submit_memory_result),
    path('memory/leaderboard/', views.memory_match_leaderboard),

    # Proverb Quiz
    path('proverb/categories/', views.ProverbCategoryListView.as_view()),
    path('proverb/questions/', views.get_proverb_questions),
    path('proverb/submit/', views.submit_proverb_answers),
    path('proverb/history/', views.proverb_quiz_history),

]
