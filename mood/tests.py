from datetime import timedelta

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import CustomUser, UserEngagementStatus


class MoodActivityIntegrationTests(APITestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            phone='09120000003',
            display_name='کاربر حال روزانه',
            password='safe-test-password',
        )
        self.client.force_authenticate(self.user)

    def test_creating_today_mood_entry_marks_mood_activity(self):
        response = self.client.post(
            '/api/mood/entries/',
            {
                'mood_score': 4,
                'date': timezone.localdate().isoformat(),
                'activity_ids': [],
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        engagement_status = UserEngagementStatus.objects.get(user=self.user)
        self.assertIsNotNone(engagement_status.mood_logged_at)

    def test_creating_past_mood_entry_does_not_mark_today_activity(self):
        yesterday = timezone.localdate() - timedelta(days=1)

        response = self.client.post(
            '/api/mood/entries/',
            {
                'mood_score': 3,
                'date': yesterday.isoformat(),
                'activity_ids': [],
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertFalse(
            UserEngagementStatus.objects.filter(user=self.user).exists()
        )
