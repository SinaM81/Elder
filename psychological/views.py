from django.db import transaction
from django.db.models import Count, Avg

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from accounts.services import is_gds_test, mark_user_activity

from .models import (
    PsychologicalTest,
    Question,
    TestResult,
    UserAnswer,
)

from .serializers import (
    PsychologicalTestListSerializer,
    PsychologicalTestDetailSerializer,
    TestResultListSerializer,
    TestResultDetailSerializer,
    SubmitTestSerializer,
)


class TestListView(generics.ListAPIView):
    """لیست تست‌های روان‌شناسی فعال"""

    serializer_class = PsychologicalTestListSerializer

    def get_queryset(self):
        return (
            PsychologicalTest.objects
            .filter(is_active=True)
            .annotate(
                total_questions=Count(
                    'questions',
                    distinct=True
                )
            )
            .order_by('order', 'title')
        )


class TestDetailView(generics.RetrieveAPIView):
    """جزئیات تست همراه با سؤالات"""

    serializer_class = PsychologicalTestDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return (
            PsychologicalTest.objects
            .filter(is_active=True)
            .prefetch_related(
                'questions',
                'interpretations'
            )
        )


class SubmitTestView(APIView):
    """ارسال پاسخ‌های تست و دریافت نتیجه"""

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = SubmitTestSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        validated_data = serializer.validated_data
        test = validated_data['test']
        answers_data = validated_data['answers']
        duration = validated_data.get(
            'duration_seconds'
        )

        test_result = TestResult.objects.create(
            user=request.user,
            test=test,
            total_score=0,
            duration_seconds=duration,
        )

        question_ids = [
            answer['question_id']
            for answer in answers_data
        ]

        questions_map = {
            question.id: question
            for question in Question.objects.filter(
                test=test,
                id__in=question_ids,
            )
        }

        total_score = 0

        for answer_data in answers_data:
            question_id = answer_data['question_id']
            question = questions_map.get(question_id)

            if question is None:
                return Response(
                    {
                        'answers': (
                            f'سؤال با شناسه {question_id} '
                            'برای این آزمون معتبر نیست.'
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            user_answer = UserAnswer.objects.create(
                test_result=test_result,
                question=question,
                answer=answer_data['answer'],
            )

            total_score += user_answer.score

        test_result.total_score = total_score
        test_result.save(
            update_fields=['total_score']
        )

        if is_gds_test(test):
            mark_user_activity(request.user, 'gds')

        result_serializer = TestResultDetailSerializer(
            test_result,
            context={
                'request': request,
            },
        )

        return Response(
            result_serializer.data,
            status=status.HTTP_201_CREATED,
        )


class UserTestResultsView(generics.ListAPIView):
    """فهرست نتایج آزمون‌های کاربر"""

    serializer_class = TestResultListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            TestResult.objects
            .filter(user=self.request.user)
            .select_related(
                'test',
                'interpretation',
            )
            .order_by('-completed_at')
        )


class TestResultDetailView(
    generics.RetrieveAPIView
):
    """نمایش جزئیات یک نتیجه متعلق به کاربر"""

    serializer_class = TestResultDetailSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            TestResult.objects
            .filter(user=self.request.user)
            .select_related(
                'test',
                'interpretation',
            )
            .prefetch_related(
                'answers__question'
            )
        )


class UserTestStatsView(APIView):
    """آمار آزمون‌های کاربر"""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user_results = TestResult.objects.filter(
            user=request.user
        )

        total_tests = user_results.count()

        last_test = (
            user_results
            .select_related(
                'test',
                'interpretation',
            )
            .order_by('-completed_at')
            .first()
        )

        severity_stats = (
            user_results
            .values('interpretation__severity')
            .annotate(count=Count('id'))
        )

        completed_tests = (
            user_results
            .values(
                'test__id',
                'test__title',
            )
            .annotate(
                times_taken=Count('id'),
                avg_score=Avg('total_score'),
            )
        )

        return Response({
            'total_tests': total_tests,
            'last_test': (
                TestResultListSerializer(
                    last_test,
                    context={'request': request},
                ).data
                if last_test
                else None
            ),
            'severity_distribution': list(
                severity_stats
            ),
            'completed_tests': list(
                completed_tests
            ),
        })


class LatestTestResultView(APIView):
    """آخرین نتیجه کاربر برای یک آزمون مشخص"""

    permission_classes = [IsAuthenticated]

    def get(self, request, test_id):
        test_result = (
            TestResult.objects
            .filter(
                user=request.user,
                test_id=test_id,
            )
            .select_related(
                'test',
                'interpretation',
            )
            .prefetch_related(
                'answers__question'
            )
            .order_by('-completed_at')
            .first()
        )

        if not test_result:
            return Response(
                {
                    'detail': (
                        'نتیجه‌ای برای این تست یافت نشد.'
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = TestResultDetailSerializer(
            test_result,
            context={
                'request': request,
            },
        )

        return Response(serializer.data)
