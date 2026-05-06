from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    PlayerProfileViewSet, StatSnapshotViewSet, MistakeCategoryViewSet,
    GameRecordViewSet, TrainingResourceViewSet, AIRecommendationViewSet
)

router = DefaultRouter()
router.register(r'profiles', PlayerProfileViewSet)
router.register(r'snapshots', StatSnapshotViewSet)
router.register(r'mistakes', MistakeCategoryViewSet)
router.register(r'games', GameRecordViewSet)
router.register(r'resources', TrainingResourceViewSet)
router.register(r'recommendations', AIRecommendationViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
