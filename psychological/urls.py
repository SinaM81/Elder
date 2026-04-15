from django.urls import path
from .views import (
    TestListView,
    TestDetailView,
    SubmitTestView,
    UserTestResultsView,
    TestResultDetailView,
    UserTestStatsView,
    LatestTestResultView
)

app_name = 'psychological_tests'

urlpatterns = [
    # لیست و جزئیات تست‌ها
    path('tests/', TestListView.as_view(), name='test-list'),
    path('tests/<slug:slug>/', TestDetailView.as_view(), name='test-detail'),
    
    # ارسال تست
    path('submit/', SubmitTestView.as_view(), name='submit-test'),
    
    # نتایج کاربر
    path('results/', UserTestResultsView.as_view(), name='user-results'),
    path('results/<int:pk>/', TestResultDetailView.as_view(), name='result-detail'),
    path('results/latest/<int:test_id>/', LatestTestResultView.as_view(), name='latest-result'),
    
    # آمار
    path('stats/', UserTestStatsView.as_view(), name='user-stats'),
]
