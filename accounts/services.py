# accounts/services.py

from datetime import timedelta
from django.utils import timezone

def is_same_local_day(dt, now=None):
    """بررسی اینکه آیا زمان ورودی مربوط به امروز است یا خیر"""
    if not dt:
        return False
    now = now or timezone.localtime()
    return timezone.localtime(dt).date() == now.date()

def is_in_current_week_persian(dt, now=None):
    """
    بررسی اینکه آیا زمان ورودی در هفته جاری (شنبه تا جمعه) قرار دارد.
    در پایتون Monday=0, Sunday=6 است. برای ایران شنبه=5 است.
    """
    if not dt:
        return False
    
    now = now or timezone.localtime()
    local_dt = timezone.localtime(dt)
    
    # پیدا کردن شنبه همین هفته
    # weekday() -> 0:Mon, 1:Tue, 2:Wed, 3:Thu, 4:Fri, 5:Sat, 6:Sun
    # ما می‌خواهیم بدانیم چند روز از آخرین شنبه گذشته است
    days_since_saturday = (now.weekday() - 5) % 7
    start_of_week = (now - timedelta(days=days_since_saturday)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    
    end_of_week = start_of_week + timedelta(days=7)
    
    return start_of_week <= local_dt < end_of_week

def calculate_engagement_status(status_obj):
    """خروجی نهایی برای نمایش در فرانت‌ایند"""
    now = timezone.localtime()
    
    items = [
        {
            'key': 'mood',
            'title': 'ثبت حال روزانه',
            'done': is_same_local_day(status_obj.mood_logged_at, now),
            'reset_cycle': 'daily',
        },
        {
            'key': 'article',
            'title': 'مطالعه یک مقاله',
            'done': is_same_local_day(status_obj.article_read_at, now),
            'reset_cycle': 'daily',
        },
        {
            'key': 'game',
            'title': 'بازی فکری',
            'done': is_same_local_day(status_obj.game_played_at, now),
            'reset_cycle': 'daily',
        },
        {
            'key': 'gds',
            'title': 'تست افسردگی (GDS)',
            'done': is_in_current_week_persian(status_obj.gds_completed_at, now),
            'reset_cycle': 'weekly',
        },
    ]
    
    completed_count = sum(1 for item in items if item['done'])
    
    return {
        'completed_count': completed_count,
        'total_count': len(items),
        'items': items,
    }
