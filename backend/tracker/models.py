from django.db import models
from django.contrib.auth.models import User

class PlayerProfile(models.Model):
    PLATFORM_CHOICES = [
        ('epic', 'Epic Games'),
        ('steam', 'Steam'),
        ('psn', 'PlayStation Network'),
        ('xbox', 'Xbox'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    platform = models.CharField(max_length=20, choices=PLATFORM_CHOICES)
    platform_identifier = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.user.username} ({self.platform})"

class StatSnapshot(models.Model):
    PLAYLIST_CHOICES = [
        ('1v1', 'Duel'),
        ('2v2', 'Doubles'),
        ('3v3', 'Standard'),
    ]
    profile = models.ForeignKey(PlayerProfile, on_delete=models.CASCADE, related_name='snapshots')
    playlist = models.CharField(max_length=10, choices=PLAYLIST_CHOICES)
    mmr = models.IntegerField()
    tier_name = models.CharField(max_length=50) # e.g., "Champion 1"
    division = models.IntegerField() # 1-4
    snapshot_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.profile.user.username} - {self.playlist} - {self.mmr} MMR"

class MistakeCategory(models.Model):
    name = models.CharField(max_length=100) # e.g., "Boost Starvation"
    description = models.TextField()
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "Mistake Categories"

    def __str__(self):
        return self.name

class GameRecord(models.Model):
    RESULT_CHOICES = [
        ('win', 'Win'),
        ('loss', 'Loss'),
    ]
    PLAYLIST_CHOICES = StatSnapshot.PLAYLIST_CHOICES
    
    profile = models.ForeignKey(PlayerProfile, on_delete=models.CASCADE, related_name='game_records')
    playlist = models.CharField(max_length=10, choices=PLAYLIST_CHOICES)
    result = models.CharField(max_length=10, choices=RESULT_CHOICES)
    notes = models.TextField(blank=True, null=True)
    recorded_at = models.DateTimeField(auto_now_add=True)
    mistakes = models.ManyToManyField(MistakeCategory, related_name='games')

    def __str__(self):
        return f"{self.profile.user.username} - {self.playlist} - {self.result} ({self.recorded_at.date()})"

class TrainingResource(models.Model):
    TYPE_CHOICES = [
        ('workshop', 'Workshop Map'),
        ('pack', 'Training Pack'),
    ]
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    name = models.CharField(max_length=255)
    code_or_url = models.CharField(max_length=255) # e.g., "A3E1-92C2-8B82-5555" or URL
    focus_area = models.CharField(max_length=100) # e.g., "Aerial Car Control"

    def __str__(self):
        return f"{self.name} ({self.get_type_display()})"

class AIRecommendation(models.Model):
    game = models.OneToOneField(GameRecord, on_delete=models.CASCADE, related_name='recommendation')
    ai_summary_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    resources = models.ManyToManyField(TrainingResource, related_name='recommendations')

    def __str__(self):
        return f"Recommendation for Game {self.game.id}"
