from rest_framework import serializers
from .models import PlayerProfile, StatSnapshot, MistakeCategory, GameRecord, TrainingResource, AIRecommendation
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class PlayerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = PlayerProfile
        fields = ['id', 'user', 'platform', 'platform_identifier']

class StatSnapshotSerializer(serializers.ModelSerializer):
    class Meta:
        model = StatSnapshot
        fields = ['id', 'profile', 'playlist', 'mmr', 'tier_name', 'division', 'snapshot_date']

class MistakeCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MistakeCategory
        fields = ['id', 'name', 'description', 'is_active']

class GameRecordSerializer(serializers.ModelSerializer):
    mistakes = MistakeCategorySerializer(many=True, read_only=True)
    mistake_ids = serializers.PrimaryKeyRelatedField(
        many=True, write_only=True, queryset=MistakeCategory.objects.all(), source='mistakes'
    )

    class Meta:
        model = GameRecord
        fields = ['id', 'profile', 'playlist', 'result', 'notes', 'recorded_at', 'mistakes', 'mistake_ids']

class TrainingResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrainingResource
        fields = ['id', 'type', 'name', 'code_or_url', 'focus_area']

class AIRecommendationSerializer(serializers.ModelSerializer):
    resources = TrainingResourceSerializer(many=True, read_only=True)
    
    class Meta:
        model = AIRecommendation
        fields = ['id', 'game', 'ai_summary_text', 'created_at', 'resources']
