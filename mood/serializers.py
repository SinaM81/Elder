from rest_framework import serializers
from .models import MoodEntry, Activity, ThoughtRecord, WeeklySummary


class ActivitySerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = Activity
        fields = ['id', 'name', 'icon', 'category', 'category_display']


class MoodEntryListSerializer(serializers.ModelSerializer):
    mood_display = serializers.CharField(source='get_mood_score_display', read_only=True)

    class Meta:
        model = MoodEntry
        fields = ['id', 'mood_score', 'mood_display', 'date', 'time', 'note']


class MoodEntryDetailSerializer(serializers.ModelSerializer):
    mood_display = serializers.CharField(source='get_mood_score_display', read_only=True)
    activities = ActivitySerializer(many=True, read_only=True)
    sleep_display = serializers.CharField(source='get_sleep_quality_display', read_only=True)
    energy_display = serializers.CharField(source='get_energy_level_display', read_only=True)
    anxiety_display = serializers.CharField(source='get_anxiety_level_display', read_only=True)

    class Meta:
        model = MoodEntry
        fields = [
            'id', 'mood_score', 'mood_display', 'note',
            'activities', 'sleep_quality', 'sleep_display',
            'energy_level', 'energy_display',
            'anxiety_level', 'anxiety_display',
            'date', 'time', 'created_at'
        ]


class MoodEntryCreateSerializer(serializers.ModelSerializer):
    activity_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )

    class Meta:
        model = MoodEntry
        fields = [
            'mood_score', 'note', 'activity_ids',
            'sleep_quality', 'energy_level', 'anxiety_level', 'date'
        ]

    def validate_date(self, value):
        from django.utils import timezone
        if value > timezone.now().date():
            raise serializers.ValidationError('نمی‌توانید برای آینده ثبت کنید.')
        return value

    def create(self, validated_data):
        activity_ids = validated_data.pop('activity_ids', [])
        user = self.context['request'].user
        mood_entry = MoodEntry.objects.create(user=user, **validated_data)
        if activity_ids:
            activities = Activity.objects.filter(id__in=activity_ids)
            mood_entry.activities.set(activities)
        return mood_entry

    def update(self, instance, validated_data):
        activity_ids = validated_data.pop('activity_ids', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if activity_ids is not None:
            activities = Activity.objects.filter(id__in=activity_ids)
            instance.activities.set(activities)
        return instance


class ThoughtRecordListSerializer(serializers.ModelSerializer):
    thinking_trap_display = serializers.CharField(
        source='get_thinking_trap_display', read_only=True
    )

    class Meta:
        model = ThoughtRecord
        fields = [
            'id', 'situation', 'emotion', 'emotion_intensity',
            'thinking_trap', 'thinking_trap_display', 'created_at'
        ]


class ThoughtRecordDetailSerializer(serializers.ModelSerializer):
    thinking_trap_display = serializers.CharField(
        source='get_thinking_trap_display', read_only=True
    )

    class Meta:
        model = ThoughtRecord
        fields = [
            'id', 'situation', 'automatic_thought', 'emotion',
            'emotion_intensity', 'thinking_trap', 'thinking_trap_display',
            'balanced_thought', 'new_emotion_intensity', 'created_at'
        ]


class ThoughtRecordCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ThoughtRecord
        fields = [
            'situation', 'automatic_thought', 'emotion',
            'emotion_intensity', 'thinking_trap',
            'balanced_thought', 'new_emotion_intensity'
        ]

    def create(self, validated_data):
        user = self.context['request'].user
        return ThoughtRecord.objects.create(user=user, **validated_data)


class WeeklySummarySerializer(serializers.ModelSerializer):
    mood_trend_display = serializers.CharField(
        source='get_mood_trend_display', read_only=True
    )

    class Meta:
        model = WeeklySummary
        fields = [
            'id', 'week_start', 'week_end', 'avg_mood',
            'avg_sleep', 'avg_energy', 'avg_anxiety',
            'total_entries', 'most_common_activity',
            'mood_trend', 'mood_trend_display', 'created_at'
        ]
