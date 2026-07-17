from django.db import transaction
from django.db.models import Count, Avg
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import (
    PsychologicalTest, Question,
    TestResult, UserAnswer
)
from .serializers import (
    PsychologicalTestListSerializer,
    PsychologicalTestDetailSerializer,
    TestResultListSerializer,
    TestResultDetailSerializer,
    SubmitTestSerializer
)


class TestListView(generics.ListAPIView):
    """لیست تست‌های روانشناسی فعال"""

    serializer_class = PsychologicalTestListSerializer

    def get_queryset(self):
        return PsychologicalTest.objects.filter(
            is_active=True
        ).annotate(
            total_questions=Count('questions')
        ).order_by('order', 'title')


class TestDetailView(generics.RetrieveAPIView):
    """جزئیات تست با سوالات"""

    serializer_class = PsychologicalTestDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return PsychologicalTest.objects.filter(
            is_active=True
        ).prefetch_related(
            'questions',
            'interpretations'
        ).annotate(
            questions_count=Count('questions')
        )


class SubmitTestView(APIView):
    """ارسال پاسخ‌های تست و دریافت نتیجه"""

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = SubmitTestSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        validated_data = serializer.validated_data
        test = validated_data['test']
        answers_data = validated_data['answers']
        duration = validated_data.get('duration_seconds')

        test_result = TestResult.objects.create(
            user=request.user,
            test=test,
            total_score=0,
            duration_seconds=duration
        )

        total_score = 0

        questions_map = {
            q.id: q for q in Question.objects.filter(
                test=test,
                id__in=[a['question_id'] for a in answers_data]
            )
        }

        user_answers = []

        for answer_data in answers_data:
            question = questions_map[answer_data['question_id']]

            user_answer = UserAnswer(
                test_result=test_result,
                question=question,
                answer=answer_data['answer']
            )
            user_answer.save()

            total_score += user_answer.score
            user_answers.append(user_answer)

        test_result.total_score = total_score
        test_result.save()

        result_serializer = TestResultDetailSerializer(test_result)
        return Response(result_serializer.data, status=status.HTTP_201_CREATED)


class UserTestResultsView(generics.ListAPIView):
    serializer_class = TestResultListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return TestResult.objects.filter(
            user=self.request.user
        ).select_related(
            'test', 'interpretation'
        ).order_by('-completed_at')


class TestResultDetailView(generics.RetrieveAPIView):
    serializer_class = TestResultDetailSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return TestResult.objects.filter(
            user=self.request.user
        ).prefetch_related(
            'answers__question'
        ).select_related(
            'test', 'interpretation'
        )


class UserTestStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        total_tests = TestResult.objects.filter(user=user).count()

        last_test = TestResult.objects.filter(
            user=user
        ).select_related('test', 'interpretation').order_by('-completed_at').first()

        severity_stats = TestResult.objects.filter(
            user=user
        ).values(
            'interpretation__severity'
        ).annotate(
            count=Count('id')
        )

        completed_tests = TestResult.objects.filter(
            user=user
        ).values('test__id', 'test__title').annotate(
            times_taken=Count('id'),
            avg_score=Avg('total_score')
        )

        return Response({
            'total_tests': total_tests,
            'last_test': TestResultListSerializer(last_test).data if last_test else None,
            'severity_distribution': list(severity_stats),
            'completed_tests': list(completed_tests)
        })


class LatestTestResultView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, test_id):
        test_result = TestResult.objects.filter(
            user=request.user,
            test_id=test_id
        ).select_related(
            'test', 'interpretation'
        ).prefetch_related(
            'answers__question'
        ).order_by('-completed_at').first()

        if not test_result:
            return Response(
                {'detail': 'نتیجه‌ای برای این تست یافت نشد.'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = TestResultDetailSerializer(test_result)
        return Response(serializer.data)
