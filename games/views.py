from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import GameScore
from .serializers import GameScoreCreateSerializer, GameScoreListSerializer


class Submit2048ScoreView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = GameScoreCreateSerializer(
            data=request.data,
            context={'request': request}
        )

        serializer.is_valid(raise_exception=True)
        score = serializer.save()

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
