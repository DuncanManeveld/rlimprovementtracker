from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import PlayerProfile, StatSnapshot, MistakeCategory, GameRecord, TrainingResource, AIRecommendation
from .serializers import (
    PlayerProfileSerializer, StatSnapshotSerializer, MistakeCategorySerializer,
    GameRecordSerializer, TrainingResourceSerializer, AIRecommendationSerializer
)
from .services import AIEvaluationService

class PlayerProfileViewSet(viewsets.ModelViewSet):
    queryset = PlayerProfile.objects.all()
    serializer_class = PlayerProfileSerializer

    @action(detail=True, methods=['post'])
    def sync_stats(self, request, pk=None):
        from .services import TrackerNetworkService
        profile = self.get_object()
        trn_service = TrackerNetworkService()
        data = trn_service.fetch_player_stats(profile.platform, profile.platform_identifier)
        
        snapshots = []
        for segment in data.get('segments', []):
            if segment.get('type') == 'playlist':
                playlist_name = segment.get('metadata', {}).get('name', '')
                playlist_map = {
                    'Ranked Duel 1v1': '1v1',
                    'Ranked Doubles 2v2': '2v2',
                    'Ranked Standard 3v3': '3v3',
                }
                playlist_code = playlist_map.get(playlist_name)
                if playlist_code:
                    mmr = segment.get('stats', {}).get('rating', {}).get('value')
                    tier = segment.get('stats', {}).get('tier', {}).get('metadata', {}).get('name')
                    division = segment.get('stats', {}).get('division', {}).get('metadata', {}).get('name')
                    
                    # Convert division name to integer if possible, or just use 0
                    div_num = 0
                    if division:
                        try:
                            div_num = int(division.split(' ')[-1])
                        except:
                            div_num = 0

                    snapshot = StatSnapshot.objects.create(
                        profile=profile,
                        playlist=playlist_code,
                        mmr=mmr,
                        tier_name=tier,
                        division=div_num
                    )
                    snapshots.append(snapshot)
        
        return Response(StatSnapshotSerializer(snapshots, many=True).data)

class StatSnapshotViewSet(viewsets.ModelViewSet):
    queryset = StatSnapshot.objects.all()
    serializer_class = StatSnapshotSerializer

class MistakeCategoryViewSet(viewsets.ModelViewSet):
    queryset = MistakeCategory.objects.all()
    serializer_class = MistakeCategorySerializer

class GameRecordViewSet(viewsets.ModelViewSet):
    queryset = GameRecord.objects.all()
    serializer_class = GameRecordSerializer

    def perform_create(self, serializer):
        game_record = serializer.save()
        # Trigger AI evaluation
        ai_service = AIEvaluationService()
        ai_service.evaluate_game(game_record)

    @action(detail=True, methods=['post'])
    def evaluate(self, request, pk=None):
        game_record = self.get_object()
        ai_service = AIEvaluationService()
        result = ai_service.evaluate_game(game_record)
        
        if isinstance(result, AIRecommendation):
            return Response(AIRecommendationSerializer(result).data)
        return Response({"error": result}, status=status.HTTP_400_BAD_REQUEST)

class TrainingResourceViewSet(viewsets.ModelViewSet):
    queryset = TrainingResource.objects.all()
    serializer_class = TrainingResourceSerializer

class AIRecommendationViewSet(viewsets.ModelViewSet):
    queryset = AIRecommendation.objects.all()
    serializer_class = AIRecommendationSerializer
