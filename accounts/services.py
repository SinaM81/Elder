from datetime import timedelta
from django.utils import timezone

from .models import UserEngagementStatus


ACTIVITY_FIELDS = {
    'mood': 'mood_logged_at',
    'article': 'article_read_at',
    'game': 'game_played_at',
    'gds': 'gds_completed_at',
}


def is_same_local_day(dt, now=None):
    if not dt:
        return False

    now = now or timezone.localtime()
    return timezone.localtime(dt).date() == now.date()


def is_in_current_week_persian(dt, now=None):
    """
    هفته جاری ایرانی: شنبه تا جمعه
    """
    if not dt:
        return False

    now = now or timezone.localtime()
    local_dt = timezone.localtime(dt)

    days_since_saturday = (now.weekday() - 5) % 7
    start_of_week = (now - timedelta(days=days_since_saturday)).replace(
        hour=0,
        minute=0,
        second=0,
        microsecond=0,
    )
    end_of_week = start_of_week + timedelta(days=7)

    return start_of_week <= local_dt < end_of_week


def mark_user_activity(user, activity_type, completed_at=None):
    """
    Persist a successful user activity and return the updated status object.
    """
    field_name = ACTIVITY_FIELDS.get(activity_type)
    if field_name is None:
        raise ValueError(f'Unsupported activity type: {activity_type}')

    status_obj, _ = UserEngagementStatus.objects.get_or_create(user=user)
    setattr(status_obj, field_name, completed_at or timezone.now())
    status_obj.save(update_fields=[field_name, 'updated_at'])
    return status_obj


def is_gds_test(test):
    normalized_slug = test.slug.strip().lower().replace('_', '-')
    return normalized_slug in {'gds', 'gds-test'}


def calculate_engagement_status(status_obj):
    now = timezone.localtime()

    activities = [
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

    completed_count = sum(1 for item in activities if item['done'])
    total_count = len(activities)
    percentage = int((completed_count / total_count) * 100) if total_count else 0

    return {
        'completed_count': completed_count,
        'total_count': total_count,
        'percentage': percentage,
        'activities': activities,
        # Backward-compatible alias for clients that still use "items".
        'items': activities,
    }
