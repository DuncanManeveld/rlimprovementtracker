import os
import google.generativeai as genai
from .models import GameRecord, AIRecommendation, TrainingResource
from django.conf import settings

class AIEvaluationService:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if api_key:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None

    def evaluate_game(self, game_record: GameRecord):
        mistakes = game_record.mistakes.all()
        
        if not self.model or os.getenv("GEMINI_API_KEY") == "your_gemini_api_key_here":
            summary_text = "AI Coach is in maintenance mode or API key is missing. Based on your mistakes, focus on positioning and boost management. Keep practicing!"
        else:
            mistake_details = [f"{m.name}: {m.description}" for m in mistakes]
            prompt = f"""
            You are an expert Rocket League coach. 
            A player just finished a {game_record.playlist} match and recorded the following mistakes:
            {", ".join(mistake_details)}

            Playlist: {game_record.get_playlist_display()}
            Result: {game_record.get_result_display()}
            Player Notes: {game_record.notes or "None"}

            Please provide a concise analysis (max 3 sentences) of these mistakes and what the player should focus on next.
            Then, suggest what type of training resources they should look for.
            """

            try:
                response = self.model.generate_content(prompt)
                summary_text = response.text
            except Exception as e:
                summary_text = f"Error during AI evaluation: {str(e)}. Please try again later."

        try:
            # Delete existing recommendation if any (OneToOneField constraint)
            AIRecommendation.objects.filter(game=game_record).delete()
            
            recommendation = AIRecommendation.objects.create(
                game=game_record,
                ai_summary_text=summary_text
            )

            # Link resources
            all_resources = TrainingResource.objects.all()
            for resource in all_resources:
                if any(mistake.name.lower() in resource.focus_area.lower() for mistake in mistakes):
                    recommendation.resources.add(resource)
                elif any(mistake.name.lower() in resource.name.lower() for mistake in mistakes):
                    recommendation.resources.add(resource)

            return recommendation
        except Exception as e:
            return f"Database error: {str(e)}"

class TrackerNetworkService:
    def __init__(self):
        self.api_key = os.getenv("TRN_API_KEY")
        self.base_url = "https://public-api.tracker.gg/v2/rocket-league/standard/profile"

    def fetch_player_stats(self, platform, platform_id):
        # In a real implementation, this would make an HTTP request to TRN
        # For now, we return mock data to allow frontend development
        return {
            "platform": platform,
            "platform_id": platform_id,
            "segments": [
                {
                    "type": "playlist",
                    "metadata": {"name": "Ranked Duel 1v1"},
                    "stats": {
                        "rating": {"value": 850},
                        "tier": {"metadata": {"name": "Platinum III"}},
                        "division": {"metadata": {"name": "Division II"}}
                    }
                },
                {
                    "type": "playlist",
                    "metadata": {"name": "Ranked Doubles 2v2"},
                    "stats": {
                        "rating": {"value": 1100},
                        "tier": {"metadata": {"name": "Diamond II"}},
                        "division": {"metadata": {"name": "Division III"}}
                    }
                },
                {
                    "type": "playlist",
                    "metadata": {"name": "Ranked Standard 3v3"},
                    "stats": {
                        "rating": {"value": 1050},
                        "tier": {"metadata": {"name": "Diamond I"}},
                        "division": {"metadata": {"name": "Division IV"}}
                    }
                }
            ]
        }
