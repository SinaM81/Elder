from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Avg, Count
from django.utils import timezone
from datetime import timedelta

from .models import MoodEntry, Activity, ThoughtRecord, WeeklySummary
from .serializers import (
    MoodEntryListSerializer, MoodEntryDetailSerializer,
    MoodEntryCreateSerializer, ActivitySerializer,
    ThoughtRecordListSerializer, ThoughtRecordDetailSerializer,
    ThoughtRecordCreateSerializer, WeeklySummarySerializer
)


# ─── فعالیت‌ها ───
class ActivityListView(generics.ListAPIView):
    """لیست فعالیت‌های پیش‌فرض"""
    serializer_class = ActivitySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Activity.objects.filter(is_default=True)


# ─── Mood Entry ───
class MoodEntryListCreateView(generics.ListCreateAPIView):
    """لیست و ثبت حال روزانه"""
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return MoodEntryCreateSerializer
        return MoodEntryListSerializer

    def get_queryset(self):
        queryset = MoodEntry.objects.filter(user=self.request.user)

        # فیلتر بر اساس بازه زمانی
        days = self.request.query_params.get('days')
        if days:
            start_date = timezone.now().date() - timedelta(days=int(days))
            queryset = queryset.filter(date__gte=start_date)

        # فیلتر بر اساس ماه
        month = self.request.query_params.get('month')
        year = self.request.query_params.get('year')
        if month and year:
            queryset = queryset.filter(date__month=month, date__year=year)

        return queryset


class MoodEntryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """جزئیات، ویرایش و حذف ثبت حال"""
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return MoodEntryCreateSerializer
        return MoodEntryDetailSerializer

    def get_queryset(self):
        return MoodEntry.objects.filter(user=self.request.user)


# ─── آمار و نمودار ───
class MoodStatsView(APIView):
    """آمار کلی حال کاربر"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now().date() - timedelta(days=days)

        entries = MoodEntry.objects.filter(
            user=request.user,
            date__gte=start_date
        )

        stats = entries.aggregate(
            avg_mood=Avg('mood_score'),
            avg_sleep=Avg('sleep_quality'),
            avg_energy=Avg('energy_level'),
            avg_anxiety=Avg('anxiety_level'),
            total_entries=Count('id')
        )

        # توزیع حال‌ها
        mood_distribution = (
            entries.values('mood_score')
            .annotate(count=Count('id'))
            .order_by('mood_score')
        )

        # پرتکرارترین فعالیت‌ها
        top_activities = (
            Activity.objects.filter(mood_entries__in=entries)
            .annotate(count=Count('mood_entries'))
            .order_by('-count')[:5]
            .values('name', 'icon', 'count')
        )

        # روند روزانه
        daily_trend = (
            entries.values('date')
            .annotate(avg_mood=Avg('mood_score'))
            .order_by('date')
        )

        return Response({
            'period_days': days,
            'stats': stats,
            'mood_distribution': list(mood_distribution),
            'top_activities': list(top_activities),
            'daily_trend': list(daily_trend),
        })


class MoodCalendarView(APIView):
    """نمای تقویمی حال‌ها"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        month = int(request.query_params.get('month', timezone.now().month))
        year = int(request.query_params.get('year', timezone.now().year))

        entries = MoodEntry.objects.filter(
            user=request.user,
            date__month=month,
            date__year=year
        ).values('date', 'mood_score')

        return Response({
            'month': month,
            'year': year,
            'entries': list(entries)
        })


# ─── ثبت افکار ───
class ThoughtRecordListCreateView(generics.ListCreateAPIView):
    """لیست و ثبت افکار"""
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ThoughtRecordCreateSerializer
        return ThoughtRecordListSerializer

    def get_queryset(self):
        return ThoughtRecord.objects.filter(user=self.request.user)


class ThoughtRecordDetailView(generics.RetrieveUpdateDestroyAPIView):
    """جزئیات، ویرایش و حذف ثبت فکر"""
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return ThoughtRecordCreateSerializer
        return ThoughtRecordDetailSerializer

    def get_queryset(self):
        return ThoughtRecord.objects.filter(user=self.request.user)


# ─── خلاصه هفتگی ───
class WeeklySummaryListView(generics.ListAPIView):
    """لیست خلاصه‌های هفتگی"""
    serializer_class = WeeklySummarySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return WeeklySummary.objects.filter(user=self.request.user)


class GenerateWeeklySummaryView(APIView):
    """تولید خلاصه هفتگی"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        today = timezone.now().date()
        week_start = today - timedelta(days=today.weekday() + 7)  # شنبه هفته قبل
        week_end = week_start + timedelta(days=6)

        # چک کن قبلاً ساخته نشده باشه
        if WeeklySummary.objects.filter(
            user=request.user, week_start=week_start
        ).exists():
            return Response(
                {'detail': 'خلاصه این هفته قبلاً ساخته شده.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        entries = MoodEntry.objects.filter(
            user=request.user,
            date__gte=week_start,
            date__lte=week_end
        )

        if not entries.exists():
            return Response(
                {'detail': 'ثبتی برای این هفته وجود ندارد.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        stats = entries.aggregate(
            avg_mood=Avg('mood_score'),
            avg_sleep=Avg('sleep_quality'),
            avg_energy=Avg('energy_level'),
            avg_anxiety=Avg('anxiety_level'),
            total=Count('id')
        )

        # پرتکرارترین فعالیت
        top_activity = (
            Activity.objects.filter(mood_entries__in=entries)
            .annotate(count=Count('mood_entries'))
            .order_by('-count')
            .first()
        )

        # محاسبه روند
        prev_week_start = week_start - timedelta(days=7)
        prev_entries = MoodEntry.objects.filter(
            user=request.user,
            date__gte=prev_week_start,
            date__lt=week_start
        )
        prev_avg = prev_entries.aggregate(avg=Avg('mood_score'))['avg']

        if prev_avg and stats['avg_mood']:
            diff = stats['avg_mood'] - prev_avg
            if diff > 0.3:
                trend = 'improving'
            elif diff < -0.3:
                trend = 'declining'
            else:
                trend = 'stable'
        else:
            trend = None

        summary = WeeklySummary.objects.create(
            user=request.user,
            week_start=week_start,
            week_end=week_end,
            avg_mood=round(stats['avg_mood'], 2),
            avg_sleep=round(stats['avg_sleep'], 2) if stats['avg_sleep'] else None,
            avg_energy=round(stats['avg_energy'], 2) if stats['avg_energy'] else None,
            avg_anxiety=round(stats['avg_anxiety'], 2) if stats['avg_anxiety'] else None,
            total_entries=stats['total'],
            most_common_activity=top_activity.name if top_activity else None,
            mood_trend=trend,
        )

        return Response(
            WeeklySummarySerializer(summary).data,
            status=status.HTTP_201_CREATED
        )
