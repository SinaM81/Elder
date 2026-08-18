from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from accounts.services import mark_user_activity

from .models import GameScore,Game2048BestScore
from .serializers import GameScoreCreateSerializer, GameScoreListSerializer,Game2048ScoreSubmitSerializer, Game2048LeaderboardSerializer


class Submit2048ScoreView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = GameScoreCreateSerializer(
            data=request.data,
            context={'request': request}
        )

        serializer.is_valid(raise_exception=True)
        score = serializer.save()
        mark_user_activity(request.user, 'game')

        response_serializer = GameScoreListSerializer(score)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )


class Leaderboard2048View(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = GameScoreListSerializer

    def get_queryset(self):
        queryset = (
            GameScore.objects
            .filter(game_slug=GameScore.GAME_2048)
            .select_related('user')
            .order_by('-score', '-best_tile', 'duration_seconds', 'created_at')
        )

        return queryset[:10]


class My2048ScoresView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = GameScoreListSerializer

    def get_queryset(self):
        return (
            GameScore.objects
            .filter(
                user=self.request.user,
                game_slug=GameScore.GAME_2048
            )
            .select_related('user')
            .order_by('-created_at')
        )
class Game2048ScoreView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = Game2048ScoreSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        score = serializer.validated_data['score']
        max_tile = serializer.validated_data['max_tile']

        best_score, _ = Game2048BestScore.objects.get_or_create(
            user=request.user
        )

        if score > best_score.score or (
            score == best_score.score and max_tile > best_score.max_tile
        ):
            best_score.score = score
            best_score.max_tile = max_tile
            best_score.save(update_fields=['score', 'max_tile', 'updated_at'])

        mark_user_activity(request.user, 'game')

        return Response({
            'score': best_score.score,
            'max_tile': best_score.max_tile,
        })


class Game2048LeaderboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        scores = list(Game2048BestScore.objects.select_related('user').order_by(
            '-score',
            '-max_tile',
            'updated_at',
            'user_id',
        )[:20])

        for rank, score in enumerate(scores, start=1):
            score.rank = rank

        serializer = Game2048LeaderboardSerializer(scores, many=True)
        return Response(serializer.data)
