from rest_framework import serializers
from .models import (
    PsychologicalTest, Question,
    ScoreInterpretation, TestResult, UserAnswer
)


class QuestionSerializer(serializers.ModelSerializer):
    """سریالایزر سوالات تست"""

    options = serializers.SerializerMethodField()

    class Meta:
        model = Question
        fields = ['id', 'text', 'order', 'help_text', 'options']

    def get_options(self, obj):
        return [
            {'value': 'yes', 'text': 'بله'},
            {'value': 'no', 'text': 'خیر'},
        ]


class ScoreInterpretationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScoreInterpretation
        fields = [
            'id', 'min_score', 'max_score', 'severity',
            'title', 'description', 'recommendation', 'color'
        ]


class PsychologicalTestListSerializer(serializers.ModelSerializer):
    questions_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = PsychologicalTest
        fields = [
            'id', 'title', 'slug', 'description',
            'icon', 'duration_minutes', 'questions_count'
        ]


class PsychologicalTestDetailSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    interpretations = ScoreInterpretationSerializer(many=True, read_only=True)
    questions_count = serializers.IntegerField(source='total_questions',read_only=True)

    class Meta:
        model = PsychologicalTest
        fields = [
            'id', 'title', 'slug', 'description', 'instruction',
            'icon', 'duration_minutes', 'questions_count',
            'questions', 'interpretations'
        ]


class UserAnswerSerializer(serializers.ModelSerializer):
    question_text = serializers.CharField(source='question.text', read_only=True)
    answer_text = serializers.SerializerMethodField()

    class Meta:
        model = UserAnswer
        fields = [
            'id', 'question', 'question_text',
            'answer', 'answer_text', 'score'
        ]
        read_only_fields = ['score']

    def get_answer_text(self, obj):
        return 'بله' if obj.answer == 'yes' else 'خیر'


class TestResultListSerializer(serializers.ModelSerializer):
    test_title = serializers.CharField(source='test.title', read_only=True)
    interpretation_title = serializers.CharField(source='interpretation.title', read_only=True)
    severity = serializers.CharField(source='interpretation.severity', read_only=True)
    color = serializers.CharField(source='interpretation.color', read_only=True)

    class Meta:
        model = TestResult
        fields = [
            'id', 'test', 'test_title', 'total_score',
            'interpretation_title', 'severity', 'color',
            'completed_at', 'duration_seconds'
        ]


class TestResultDetailSerializer(serializers.ModelSerializer):
    test = PsychologicalTestListSerializer(read_only=True)
    interpretation = ScoreInterpretationSerializer(read_only=True)
    answers = UserAnswerSerializer(many=True, read_only=True)

    class Meta:
        model = TestResult
        fields = [
            'id', 'test', 'total_score', 'interpretation',
            'completed_at', 'duration_seconds', 'answers'
        ]


class SubmitAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    answer = serializers.ChoiceField(choices=['yes', 'no'])


class SubmitTestSerializer(serializers.Serializer):
    test_id = serializers.IntegerField()
    duration_seconds = serializers.IntegerField(required=False, allow_null=True)
    answers = SubmitAnswerSerializer(many=True)

    def validate_answers(self, value):
        if not value:
            raise serializers.ValidationError("حداقل یک پاسخ باید ارسال شود.")
        return value

    def validate(self, data):
        test_id = data.get('test_id')

        try:
            test = PsychologicalTest.objects.get(id=test_id, is_active=True)
        except PsychologicalTest.DoesNotExist:
            raise serializers.ValidationError("تست مورد نظر یافت نشد.")

        questions_count = test.questions.count()
        answers_count = len(data['answers'])

        if answers_count != questions_count:
            raise serializers.ValidationError(
                f"باید به تمام {questions_count} سوال پاسخ دهید."
            )

        question_ids = set()

        for answer in data['answers']:
            question_id = answer['question_id']

            if question_id in question_ids:
                raise serializers.ValidationError(
                    f"سوال {question_id} تکراری است."
                )
            question_ids.add(question_id)

            if not Question.objects.filter(id=question_id, test=test).exists():
                raise serializers.ValidationError(
                    f"سوال {question_id} متعلق به این تست نیست."
                )

        data['test'] = test
        return data
