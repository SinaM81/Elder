from unittest.mock import patch

from django.core.cache import cache
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework.throttling import ScopedRateThrottle

from .models import CustomUser, EmergencyContact, HealthProfile


class UserActivityStatusApiTests(APITestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            phone='09120000002',
            display_name='کاربر فعالیت',
            password='safe-test-password',
        )
        self.client.force_authenticate(self.user)

    def test_get_activity_status_uses_canonical_route_and_compatible_shape(self):
        response = self.client.get('/api/accounts/activity/status/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['completed_count'], 0)
        self.assertEqual(response.data['total_count'], 4)
        self.assertEqual(response.data['percentage'], 0)
        self.assertEqual(response.data['activities'], response.data['items'])
        self.assertEqual(
            {item['key'] for item in response.data['activities']},
            {'mood', 'article', 'game', 'gds'},
        )

    def test_legacy_activity_status_route_remains_available(self):
        response = self.client.get('/api/accounts/activity-status/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('activities', response.data)
        self.assertIn('items', response.data)

    def test_manual_activity_endpoint_is_not_available(self):
        response = self.client.post(
            '/api/accounts/activity/mark-done/',
            {'activity_type': 'mood'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class UserProfileApiTests(APITestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            phone='09120000006',
            display_name='کاربر پروفایل',
            password='safe-test-password',
        )
        self.client.force_authenticate(self.user)

    def health_payload(self, **overrides):
        payload = {
            'age': 70,
            'gender': 'M',
            'education': 'diploma',
            'living_status': 'spouse',
            'blood_type': 'A+',
            'allergies': 'پنی‌سیلین',
            'chronic_diseases': 'فشار خون',
            'special_conditions': 'کنترل فشار خون',
            'has_alzheimer': False,
            'has_mobility_issues': True,
            'has_vision_issues': True,
            'has_hearing_issues': False,
            'has_diabetes': False,
            'has_heart_disease': True,
            'other_conditions': 'آرتروز',
            'preferred_font_size': 'xlarge',
        }
        payload.update(overrides)
        return payload

    def test_health_profile_persists_complete_medical_data(self):
        response = self.client.post(
            '/api/accounts/health-profile/',
            self.health_payload(),
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        profile = HealthProfile.objects.get(user=self.user)
        self.assertEqual(profile.blood_type, 'A+')
        self.assertEqual(profile.allergies, 'پنی‌سیلین')
        self.assertEqual(profile.chronic_diseases, 'فشار خون')
        self.assertEqual(profile.special_conditions, 'کنترل فشار خون')
        self.assertTrue(profile.has_mobility_issues)
        self.assertTrue(profile.has_heart_disease)
        self.assertEqual(profile.preferred_font_size, 'xlarge')

    def test_health_profile_rejects_age_outside_supported_range(self):
        response = self.client.post(
            '/api/accounts/health-profile/',
            self.health_payload(age=121),
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('age', response.data)

    def test_current_user_profile_flags_use_correct_relations(self):
        initial_response = self.client.get('/api/accounts/me/')

        self.assertEqual(initial_response.status_code, status.HTTP_200_OK)
        self.assertFalse(initial_response.data['has_health_profile'])
        self.assertFalse(initial_response.data['has_emergency_contact'])

        HealthProfile.objects.create(
            user=self.user,
            age=70,
            gender='M',
        )
        EmergencyContact.objects.create(
            user=self.user,
            name='علی رضایی',
            phone='09121111111',
            relation='child',
        )

        completed_response = self.client.get('/api/accounts/me/')

        self.assertTrue(completed_response.data['has_health_profile'])
        self.assertTrue(completed_response.data['has_emergency_contact'])

    def test_emergency_contact_update_does_not_create_duplicate(self):
        create_response = self.client.post(
            '/api/accounts/emergency-contacts/',
            {
                'name': 'علی رضایی',
                'phone': '09121111111',
                'relation': 'child',
            },
            format='json',
        )

        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        contact_id = create_response.data['id']

        update_response = self.client.put(
            f'/api/accounts/emergency-contacts/{contact_id}/',
            {
                'name': 'مریم رضایی',
                'phone': '09122222222',
                'relation': 'nurse',
            },
            format='json',
        )

        self.assertEqual(update_response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            EmergencyContact.objects.filter(user=self.user).count(),
            1,
        )
        self.assertEqual(update_response.data['name'], 'مریم رضایی')
        self.assertEqual(update_response.data['relation_display'], 'پرستار')

    def test_emergency_contact_rejects_invalid_phone(self):
        response = self.client.post(
            '/api/accounts/emergency-contacts/',
            {
                'name': 'مخاطب نامعتبر',
                'phone': '1234',
                'relation': 'other',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('phone', response.data)


class RegistrationAndLoginSecurityTests(APITestCase):
    def setUp(self):
        cache.clear()

    def registration_payload(self, **overrides):
        payload = {
            'phone': '09120000007',
            'display_name': 'کاربر امنیتی',
            'password': 'M4p!RiverStone#2026',
            'password_confirm': 'M4p!RiverStone#2026',
        }
        payload.update(overrides)
        return payload

    def test_registration_rejects_common_password(self):
        response = self.client.post(
            '/api/accounts/register/',
            self.registration_payload(
                password='password',
                password_confirm='password',
            ),
            format='json',
            REMOTE_ADDR='10.10.0.1',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', response.data)
        self.assertFalse(
            CustomUser.objects.filter(phone='09120000007').exists()
        )

    def test_registration_accepts_simple_numeric_password(self):
        response = self.client.post(
            '/api/accounts/register/',
            self.registration_payload(
                password='246813',
                password_confirm='246813',
            ),
            format='json',
            REMOTE_ADDR='10.10.0.2',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = CustomUser.objects.get(phone='09120000007')
        self.assertTrue(user.check_password('246813'))

    def test_registration_rejects_short_password(self):
        response = self.client.post(
            '/api/accounts/register/',
            self.registration_payload(
                password='A7!sh',
                password_confirm='A7!sh',
            ),
            format='json',
            REMOTE_ADDR='10.10.0.3',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', response.data)

    def test_registration_stores_valid_password_as_hash(self):
        raw_password = 'M4p!RiverStone#2026'

        response = self.client.post(
            '/api/accounts/register/',
            self.registration_payload(password=raw_password),
            format='json',
            REMOTE_ADDR='10.10.0.4',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        user = CustomUser.objects.get(phone='09120000007')
        self.assertNotEqual(user.password, raw_password)
        self.assertTrue(user.check_password(raw_password))

    @patch.dict(
        ScopedRateThrottle.THROTTLE_RATES,
        {'auth_login': '2/minute'},
        clear=False,
    )
    def test_login_is_throttled_by_client_ip(self):
        payload = {
            'phone': '09129999999',
            'password': 'incorrect-password',
        }

        first_response = self.client.post(
            '/api/accounts/login/',
            payload,
            format='json',
            REMOTE_ADDR='10.20.0.1',
        )
        second_response = self.client.post(
            '/api/accounts/login/',
            payload,
            format='json',
            REMOTE_ADDR='10.20.0.1',
        )
        throttled_response = self.client.post(
            '/api/accounts/login/',
            payload,
            format='json',
            REMOTE_ADDR='10.20.0.1',
        )

        self.assertEqual(first_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(second_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            throttled_response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS,
        )
        self.assertIn('Retry-After', throttled_response)

    @patch.dict(
        ScopedRateThrottle.THROTTLE_RATES,
        {'auth_register': '2/minute'},
        clear=False,
    )
    def test_registration_is_throttled_by_client_ip(self):
        weak_payload = self.registration_payload(
            password='password',
            password_confirm='password',
        )

        first_response = self.client.post(
            '/api/accounts/register/',
            weak_payload,
            format='json',
            REMOTE_ADDR='10.30.0.1',
        )
        second_response = self.client.post(
            '/api/accounts/register/',
            weak_payload,
            format='json',
            REMOTE_ADDR='10.30.0.1',
        )
        throttled_response = self.client.post(
            '/api/accounts/register/',
            weak_payload,
            format='json',
            REMOTE_ADDR='10.30.0.1',
        )

        self.assertEqual(first_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(second_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            throttled_response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS,
        )
