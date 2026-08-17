from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import CustomUser, UserEngagementStatus

from .models import Article, Author, Category


class ArticleActivityIntegrationTests(APITestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            phone='09120000004',
            display_name='کاربر مقاله',
            password='safe-test-password',
        )
        self.author = Author.objects.create(
            full_name='نویسنده تست',
            bio='زندگی‌نامه نویسنده',
        )
        self.category = Category.objects.create(
            name='سلامت',
            slug='health',
        )
        self.article = Article.objects.create(
            title='مقاله تست',
            slug='test-article',
            author=self.author,
            category=self.category,
            summary='خلاصه مقاله',
            content='متن مقاله',
            status='published',
            published_at=timezone.now(),
        )

    def test_authenticated_article_view_marks_article_activity(self):
        self.client.force_authenticate(self.user)

        response = self.client.get(
            f'/api/articles/{self.article.slug}/'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        engagement_status = UserEngagementStatus.objects.get(user=self.user)
        self.assertIsNotNone(engagement_status.article_read_at)

    def test_anonymous_article_view_does_not_create_activity_status(self):
        response = self.client.get(
            f'/api/articles/{self.article.slug}/'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(UserEngagementStatus.objects.exists())
