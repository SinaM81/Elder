from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import CustomUser, UserEngagementStatus
from .models import Game2048BestScore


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

    def test_2048_leaderboard_returns_ranked_best_scores(self):
        second_user = CustomUser.objects.create_user(
            phone='09120000008',
            display_name='بازیکن دوم',
            password='safe-test-password',
        )
        Game2048BestScore.objects.create(
            user=self.user,
            score=128,
            max_tile=32,
        )
        Game2048BestScore.objects.create(
            user=second_user,
            score=256,
            max_tile=64,
        )

        response = self.client.get('/api/games/2048/leaderboard/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]['rank'], 1)
        self.assertEqual(response.data[0]['display_name'], 'بازیکن دوم')
        self.assertEqual(response.data[0]['score'], 256)
        self.assertEqual(response.data[1]['rank'], 2)
        self.assertEqual(response.data[1]['display_name'], 'کاربر بازی')
