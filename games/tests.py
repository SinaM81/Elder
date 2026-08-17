from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import CustomUser, UserEngagementStatus


class GameActivityIntegrationTests(APITestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            phone='09120000005',
            display_name='کاربر بازی',
            password='safe-test-password',
        )
        self.client.force_authenticate(self.user)

    def test_submitting_2048_score_marks_game_activity(self):
        response = self.client.post(
            '/api/games/2048/score/',
            {
                'score': 128,
                'max_tile': 32,
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        engagement_status = UserEngagementStatus.objects.get(user=self.user)
        self.assertIsNotNone(engagement_status.game_played_at)
