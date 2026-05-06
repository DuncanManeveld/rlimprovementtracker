from django.contrib import admin
from .models import PlayerProfile, StatSnapshot, MistakeCategory, GameRecord, TrainingResource, AIRecommendation

@admin.register(PlayerProfile)
class PlayerProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'platform', 'platform_identifier')
    search_fields = ('user__username', 'platform_identifier')

@admin.register(StatSnapshot)
class StatSnapshotAdmin(admin.ModelAdmin):
    list_display = ('profile', 'playlist', 'mmr', 'tier_name', 'division', 'snapshot_date')
    list_filter = ('playlist', 'tier_name')
    date_hierarchy = 'snapshot_date'

@admin.register(MistakeCategory)
class MistakeCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('name',)

@admin.register(GameRecord)
class GameRecordAdmin(admin.ModelAdmin):
    list_display = ('profile', 'playlist', 'result', 'recorded_at')
    list_filter = ('playlist', 'result')
    date_hierarchy = 'recorded_at'
    filter_horizontal = ('mistakes',)

@admin.register(TrainingResource)
class TrainingResourceAdmin(admin.ModelAdmin):
    list_display = ('name', 'type', 'focus_area')
    list_filter = ('type', 'focus_area')
    search_fields = ('name', 'code_or_url')

@admin.register(AIRecommendation)
class AIRecommendationAdmin(admin.ModelAdmin):
    list_display = ('game', 'created_at')
    date_hierarchy = 'created_at'
    filter_horizontal = ('resources',)
