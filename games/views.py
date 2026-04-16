from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Avg, Max, Count, Q
from .models import (
    CardTheme, Card, MemoryMatchResult, PAIR_COUNTS,
    ProverbCategory, ProverbQuestion, ProverbQuizResult, ProverbUserAnswer
)
from .serializers import (
    CardThemeListSerializer, CardThemeDetailSerializer,
    MemoryMatchSubmitSerializer, MemoryMatchResultSerializer,
    ProverbCategorySerializer, ProverbQuestionSerializer,
    ProverbQuizSubmitSerializer, ProverbQuizResultSerializer
)
import random


# ════════════════════════════════════════
#  بازی ۱: Memory Match
# ════════════════════════════════════════

class CardThemeListView(generics.ListAPIView):
    """لیست تم‌های فعال"""
    serializer_class = CardThemeListSerializer
    permission_classes = [IsAuthenticated]
    queryset = CardTheme.objects.filter(is_active=True)


class CardThemeDetailView(generics.RetrieveAPIView):
    """جزئیات تم + کارت‌ها"""
    serializer_class = CardThemeDetailSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = 'slug'
    queryset = CardTheme.objects.filter(is_active=True)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def start_memory_game(request):
    """
    شروع بازی: تم و سختی رو بفرست، کارت‌های شافل‌شده بگیر
    POST: { "theme_slug": "flowers", "difficulty": "easy" }
    """
    theme_slug = request.data.get('theme_slug')
    difficulty = request.data.get('difficulty', 'easy')

    try:
        theme = CardTheme.objects.get(slug=theme_slug, is_active=True)
    except CardTheme.DoesNotExist:
        return Response({"error": "تم پیدا نشد."}, status=404)

    pair_count = PAIR_COUNTS.get(difficulty, 4)
    cards = list(theme.cards.all())

    if len(cards) < pair_count:
        return Response(
            {"error": f"این تم حداقل {pair_count} کارت نیاز دارد. فعلاً {len(cards)} کارت دارد."},
            status=400
        )

    # انتخاب تصادفی و ساخت جفت
    selected = random.sample(cards, pair_count)
    game_cards = []
    for i, card in enumerate(selected):
        game_cards.append({
            'pair_id': i,
            'card_id': card.id,
            'title': card.title,
            'image': request.build_absolute_uri(card.image.url)
        })
        game_cards.append({
            'pair_id': i,
            'card_id': card.id,
            'title': card.title,
            'image': request.build_absolute_uri(card.image.url)
        })

    random.shuffle(game_cards)

    # اضافه کردن position بعد از شافل
    for idx, card in enumerate(game_cards):
        card['position'] = idx

    return Response({
        'theme': theme.title,
        'difficulty': difficulty,
        'total_pairs': pair_count,
        'cards': game_cards
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_memory_result(request):
    """
    ثبت نتیجه بازی Memory Match
    POST: { "theme_id": 1, "difficulty": "easy", "moves": 12, "time_seconds": 45 }
    """
    serializer = MemoryMatchSubmitSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    result = MemoryMatchResult.objects.create(
        user=request.user,
        theme_id=data['theme_id'],
        difficulty=data['difficulty'],
        total_pairs=PAIR_COUNTS[data['difficulty']],
        moves=data['moves'],
        time_seconds=data['time_seconds'],
        is_completed=data.get('is_completed', True)
    )

    return Response({
        'message': 'نتیجه ثبت شد!',
        'result': MemoryMatchResultSerializer(result).data
    }, status=201)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def memory_match_leaderboard(request):
    """تابلو رکوردها: بهترین نتایج هر سطح"""
    difficulty = request.query_params.get('difficulty', 'easy')

    # بهترین ۱۰ نتیجه
    top_results = MemoryMatchResult.objects.filter(
        difficulty=difficulty,
        is_completed=True
    ).order_by('-score')[:10]

    # رکورد شخصی کاربر
    personal_best = MemoryMatchResult.objects.filter(
        user=request.user,
        difficulty=difficulty,
        is_completed=True
    ).order_by('-score').first()

    return Response({
        'difficulty': difficulty,
        'leaderboard': MemoryMatchResultSerializer(top_results, many=True).data,
        'personal_best': MemoryMatchResultSerializer(personal_best).data if personal_best else None
    })


# ════════════════════════════════════════
#  بازی ۲: تکمیل ضرب‌المثل
# ════════════════════════════════════════

class ProverbCategoryListView(generics.ListAPIView):
    """لیست دسته‌بندی‌ها"""
    serializer_class = ProverbCategorySerializer
    permission_classes = [IsAuthenticated]
    queryset = ProverbCategory.objects.filter(is_active=True)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_proverb_questions(request):
    """
    دریافت سوالات برای شروع بازی
    GET params: ?category=slug&difficulty=easy&count=10
    """
    category_slug = request.query_params.get('category')
    difficulty = request.query_params.get('difficulty')
    count = int(request.query_params.get('count', 10))

    questions = ProverbQuestion.objects.filter(is_active=True)

    if category_slug:
        questions = questions.filter(category__slug=category_slug)
    if difficulty:
        questions = questions.filter(difficulty=difficulty)

    # انتخاب تصادفی
    questions = list(questions)
    if len(questions) > count:
        questions = random.sample(questions, count)
    else:
        random.shuffle(questions)

    serializer = ProverbQuestionSerializer(questions, many=True)

    return Response({
        'count': len(questions),
        'questions': serializer.data
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_proverb_answers(request):
    """
    ارسال پاسخ‌ها و دریافت نتیجه
    POST: {
        "category_id": 1,
        "time_seconds": 120,
        "answers": [
            {"question_id": 1, "selected_option": 2},
            {"question_id": 2, "selected_option": 1},
            ...
        ]
    }
    """
    serializer = ProverbQuizSubmitSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    answers_data = data['answers']
    category_id = data.get('category_id')
    time_seconds = data.get('time_seconds')

    # بررسی سوالات
    question_ids = [a['question_id'] for a in answers_data]
    questions = ProverbQuestion.objects.filter(id__in=question_ids)
    question_map = {q.id: q for q in questions}

    if len(question_map) != len(question_ids):
        return Response({"error": "برخی سوالات معتبر نیستند."}, status=400)

    # محاسبه نتایج
    correct_count = 0
    answer_details = []

    for ans in answers_data:
        question = question_map[ans['question_id']]
        is_correct = (ans['selected_option'] == question.correct_option)
        if is_correct:
            correct_count += 1
        answer_details.append({
            'question': question,
            'selected_option': ans['selected_option'],
            'is_correct': is_correct
        })

    # ذخیره نتیجه
    result = ProverbQuizResult.objects.create(
        user=request.user,
        category_id=category_id,
        total_questions=len(answers_data),
        correct_answers=correct_count,
        wrong_answers=len(answers_data) - correct_count,
        time_seconds=time_seconds
    )

    # ذخیره جزئیات پاسخ‌ها
    user_answers = []
    for detail in answer_details:
        user_answers.append(ProverbUserAnswer(
            result=result,
            question=detail['question'],
            selected_option=detail['selected_option'],
            is_correct=detail['is_correct']
        ))
    ProverbUserAnswer.objects.bulk_create(user_answers)

    # ساخت پاسخ با جواب‌های صحیح
    response_answers = []
    for detail in answer_details:
        q = detail['question']
        response_answers.append({
            'question': q.question_text,
            'your_answer': detail['selected_option'],
            'correct_answer': q.correct_option,
            'correct_text': q.correct_answer_text,
            'is_correct': detail['is_correct']
        })

    return Response({
        'message': 'نتیجه ثبت شد!',
        'score': result.score,
        'correct_answers': correct_count,
        'total_questions': len(answers_data),
        'result_id': result.id,
        'details': response_answers
    }, status=201)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def proverb_quiz_history(request):
    """تاریخچه بازی‌های کاربر"""
    results = ProverbQuizResult.objects.filter(user=request.user)[:20]
    serializer = ProverbQuizResultSerializer(results, many=True)
    return Response(serializer.data)


# ════════════