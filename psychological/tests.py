from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import CustomUser, UserEngagementStatus

from .models import (
    PsychologicalTest,
    Question,
    ScoreInterpretation,
    TestResult,
)


class SubmitTestResultTests(APITestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            phone='09120000001',
            display_name='کاربر تست',
            password='safe-test-password',
        )
        self.client.force_authenticate(self.user)

        self.test = PsychologicalTest.objects.create(
            title='تست نمونه',
            slug='GDS_Test',
            description='توضیحات تست نمونه',
            instruction='به سؤال پاسخ دهید.',
        )
        self.question = Question.objects.create(
            test=self.test,
            text='آیا احساس ناراحتی دارید؟',
            order=1,
            polarity='negative',
        )
        self.zero_score_interpretation = ScoreInterpretation.objects.create(
            test=self.test,
            min_score=0,
            max_score=0,
            severity='normal',
            title='طبیعی',
            description='امتیاز صفر',
        )
        self.one_score_interpretation = ScoreInterpretation.objects.create(
            test=self.test,
            min_score=1,
            max_score=1,
            severity='mild',
            title='خفیف',
            description='امتیاز یک',
        )

    def test_submit_persists_interpretation_for_final_score(self):
        response = self.client.post(
            '/api/psychological/submit/',
            {
                'test_id': self.test.id,
                'duration_seconds': 15,
                'answers': [
                    {
                        'question_id': self.question.id,
                        'answer': 'yes',
                    }
                ],
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        result = TestResult.objects.get(id=response.data['id'])
        result.refresh_from_db()

        self.assertEqual(result.total_score, 1)
        self.assertEqual(
            result.interpretation_id,
            self.one_score_interpretation.id,
        )
        self.assertNotEqual(
            result.interpretation_id,
            self.zero_score_interpretation.id,
        )

        engagement_status = UserEngagementStatus.objects.get(user=self.user)
        self.assertIsNotNone(engagement_status.gds_completed_at)
