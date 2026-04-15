from django.urls import path
from . import views

app_name = 'mood'

urlpatterns = [
    # فعالیت‌ها
    path('activities/', views.ActivityListView.as_view(), name='activity-list'),

    # ثبت حال
    path('entries/', views.MoodEntryListCreateView.as_view(), name='mood-list-create'),
    path('entries/<int:pk>/', views.MoodEntryDetailView.as_view(), name='mood-detail'),

    # آمار
    path('stats/', views.MoodStatsView.as_view(), name='mood-stats'),
    path('calendar/', views.MoodCalendarView.as_view(), name='mood-calendar'),

    # ثبت افکار
    path('thoughts/', views.ThoughtRecordListCreateView.as_view(), name='thought-list-create'),
    path('thoughts/<int:pk>/', views.ThoughtRecordDetailView.as_view(), name='thought-detail'),

    # خلاصه هفتگی
    path('weekly-summary/', views.WeeklySummaryListView.as_view(), name='weekly-summary-list'),
    path('weekly-summary/generate/', views.GenerateWeeklySummaryView.as_view(), name='weekly-summary-generate'),
]
