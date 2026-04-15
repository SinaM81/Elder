from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Avg
from django.shortcuts import get_object_or_404
from .models import (
    PsychologicalTest, Question, AnswerOption,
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
            questions_count=Count('questions')
        ).order_by('order', 'title')


class TestDetailView(generics.RetrieveAPIView):
    """جزئیات تست با سوالات و گزینه‌ها"""
    
    serializer_class = PsychologicalTestDetailSerializer
    lookup_field = 'slug'
    
    def get_queryset(self):
        return PsychologicalTest.objects.filter(
            is_active=True
        ).prefetch_related(
            'questions__options',
            'interpretations'
        ).annotate(
            questions_count=Count('questions')
        )


class SubmitTestView(APIView):
    """ارسال پاسخ‌های تست و دریافت نتیجه"""
    
    permission_classes = [IsAuthenticated]
    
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
        
        # ایجاد نتیجه تست
        test_result = TestResult.objects.create(
            user=request.user,
            test=test,
            total_score=0,
            duration_seconds=duration
        )
        
        # ذخیره پاسخ‌ها و محاسبه نمره کل
        total_score = 0
        
        for answer_data in answers_data:
            question = Question.objects.get(id=answer_data['question_id'])
            option = AnswerOption.objects.get(id=answer_data['option_id'])
            
            user_answer = UserAnswer.objects.create(
                test_result=test_result,
                question=question,
                selected_option=option
            )
            
            total_score += user_answer.score
        
        # به‌روزرسانی نمره کل
        test_result.total_score = total_score
        test_result.save()  # این باعث تعیین خودکار interpretation می‌شود
        
        # بازگشت نتیجه
        result_serializer = TestResultDetailSerializer(test_result)
        return Response(result_serializer.data, status=status.HTTP_201_CREATED)


class UserTestResultsView(generics.ListAPIView):
    """لیست نتایج تست‌های کاربر"""
    
    serializer_class = TestResultListSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return TestResult.objects.filter(
            user=self.request.user
        ).select_related(
            'test', 'interpretation'
        ).order_by('-completed_at')


class TestResultDetailView(generics.RetrieveAPIView):
    """جزئیات یک نتیجه تست"""
    
    serializer_class = TestResultDetailSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return TestResult.objects.filter(
            user=self.request.user
        ).prefetch_related(
            'answers__question',
            'answers__selected_option'
        ).select_related(
            'test', 'interpretation'
        )


class UserTestStatsView(APIView):
    """آمار تست‌های کاربر"""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # تعداد کل تست‌های انجام شده
        total_tests = TestResult.objects.filter(user=user).count()
        
        # آخرین تست
        last_test = TestResult.objects.filter(
            user=user
        ).select_related('test', 'interpretation').order_by('-completed_at').first()
        
        # آمار بر اساس شدت
        severity_stats = TestResult.objects.filter(
            user=user
        ).values(
            'interpretation__severity'
        ).annotate(
            count=Count('id')
        )
        
        # تست‌های انجام شده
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
    """آخرین نتیجه یک تست خاص برای کاربر"""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request, test_id):
        test_result = TestResult.objects.filter(
            user=request.user,
            test_id=test_id
        ).select_related(
            'test', 'interpretation'
        ).prefetch_related(
            'answers__question',
            'answers__selected_option'
        ).order_by('-completed_at').first()
        
        if not test_result:
            return Response(
                {'detail': 'نتیجه‌ای برای این تست یافت نشد.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = TestResultDetailSerializer(test_result)
        return Response(serializer.data)
