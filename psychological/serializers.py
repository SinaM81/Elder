from rest_framework import serializers
from .models import (
    PsychologicalTest, Question, AnswerOption,
    ScoreInterpretation, TestResult, UserAnswer
)


class AnswerOptionSerializer(serializers.ModelSerializer):
    """سریالایزر گزینه‌های پاسخ"""
    
    class Meta:
        model = AnswerOption
        fields = ['id', 'text', 'value', 'order']


class QuestionSerializer(serializers.ModelSerializer):
    """سریالایزر سوالات تست"""
    
    options = AnswerOptionSerializer(many=True, read_only=True)
    
    class Meta:
        model = Question
        fields = ['id', 'text', 'order', 'help_text', 'options']


class ScoreInterpretationSerializer(serializers.ModelSerializer):
    """سریالایزر تفسیر نمرات"""
    
    class Meta:
        model = ScoreInterpretation
        fields = [
            'id', 'min_score', 'max_score', 'severity',
            'title', 'description', 'recommendation', 'color'
        ]


class PsychologicalTestListSerializer(serializers.ModelSerializer):
    """سریالایزر لیست تست‌ها"""
    
    questions_count = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = PsychologicalTest
        fields = [
            'id', 'title', 'slug', 'description',
            'icon', 'duration_minutes', 'questions_count'
        ]


class PsychologicalTestDetailSerializer(serializers.ModelSerializer):
    """سریالایزر جزئیات تست (با سوالات)"""
    
    questions = QuestionSerializer(many=True, read_only=True)
    interpretations = ScoreInterpretationSerializer(many=True, read_only=True)
    questions_count = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = PsychologicalTest
        fields = [
            'id', 'title', 'slug', 'description', 'instruction',
            'icon', 'duration_minutes', 'questions_count',
            'questions', 'interpretations'
        ]


class UserAnswerSerializer(serializers.ModelSerializer):
    """سریالایزر پاسخ کاربر"""
    
    question_text = serializers.CharField(source='question.text', read_only=True)
    selected_option_text = serializers.CharField(source='selected_option.text', read_only=True)
    
    class Meta:
        model = UserAnswer
        fields = [
            'id', 'question', 'question_text',
            'selected_option', 'selected_option_text', 'score'
        ]
        read_only_fields = ['score']


class TestResultListSerializer(serializers.ModelSerializer):
    """سریالایزر لیست نتایج تست"""
    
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
    """سریالایزر جزئیات نتیجه تست"""
    
    test = PsychologicalTestListSerializer(read_only=True)
    interpretation = ScoreInterpretationSerializer(read_only=True)
    answers = UserAnswerSerializer(many=True, read_only=True)
    
    class Meta:
        model = TestResult
        fields = [
            'id', 'test', 'total_score', 'interpretation',
            'completed_at', 'duration_seconds', 'answers'
        ]


class SubmitTestSerializer(serializers.Serializer):
    """سریالایزر ارسال پاسخ‌های تست"""
    
    test_id = serializers.IntegerField()
    duration_seconds = serializers.IntegerField(required=False, allow_null=True)
    answers = serializers.ListField(
        child=serializers.DictField(
            child=serializers.IntegerField()
        )
    )
    
    def validate_answers(self, value):
        """اعتبارسنجی پاسخ‌ها"""
        if not value:
            raise serializers.ValidationError("حداقل یک پاسخ باید ارسال شود.")
        
        for answer in value:
            if 'question_id' not in answer or 'option_id' not in answer:
                raise serializers.ValidationError(
                    "هر پاسخ باید شامل question_id و option_id باشد."
                )
        
        return value
    
    def validate(self, data):
        """اعتبارسنجی کلی"""
        test_id = data.get('test_id')
        
        # بررسی وجود تست
        try:
            test = PsychologicalTest.objects.get(id=test_id, is_active=True)
        except PsychologicalTest.DoesNotExist:
            raise serializers.ValidationError("تست مورد نظر یافت نشد.")
        
        # بررسی تعداد سوالات
        questions_count = test.questions.count()
        answers_count = len(data['answers'])
        
        if answers_count != questions_count:
            raise serializers.ValidationError(
                f"باید به تمام {questions_count} سوال پاسخ دهید."
            )
        
        # بررسی صحت سوالات و گزینه‌ها
        question_ids = set()
        for answer in data['answers']:
            question_id = answer['question_id']
            option_id = answer['option_id']
            
            # بررسی تکراری نبودن سوال
            if question_id in question_ids:
                raise serializers.ValidationError(
                    f"سوال {question_id} تکراری است."
                )
            question_ids.add(question_id)
            
            # بررسی تعلق سوال به تست
            try:
                question = Question.objects.get(id=question_id, test=test)
            except Question.DoesNotExist:
                raise serializers.ValidationError(
                    f"سوال {question_id} متعلق به این تست نیست."
                )
            
            # بررسی تعلق گزینه به سوال
            if not AnswerOption.objects.filter(
                id=option_id, question=question
            ).exists():
                raise serializers.ValidationError(
                    f"گزینه {option_id} متعلق به سوال {question_id} نیست."
                )
        
        data['test'] = test
        return data
