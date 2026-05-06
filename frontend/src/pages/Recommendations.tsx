import React, { useState, useEffect } from 'react';
import { Lightbulb, ExternalLink, Play, BookOpen } from 'lucide-react';
import api from '../services/api';

const Recommendations: React.FC = () => {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const response = await api.get('recommendations/');
        setRecommendations(response.data.sort((a: any, b: any) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ));
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRecs();
  }, []);

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">AI Coach Analysis</h1>
        <p className="text-secondary">Personalized training advice based on your recorded games.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-pulse text-primary font-bold">Consulting your AI Coach...</div>
        </div>
      ) : recommendations.length > 0 ? (
        <div className="space-y-12">
          {recommendations.map((rec) => (
            <div key={rec.id} className="bg-surface rounded-2xl border border-slate-700 shadow-xl overflow-hidden">
              <div className="p-6 bg-primary/5 border-b border-slate-700 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-primary rounded-lg text-white">
                    <Lightbulb size={24} />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg text-slate-100">Analysis for Match #{rec.game}</h2>
                    <p className="text-xs text-secondary uppercase tracking-wider">
                      {new Date(rec.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-8">
                {/* AI Summary */}
                <div className="prose prose-invert max-w-none">
                  <p className="text-slate-300 text-lg leading-relaxed italic">
                    "{rec.ai_summary_text}"
                  </p>
                </div>

                {/* Training Resources */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-secondary uppercase tracking-widest flex items-center space-x-2">
                    <BookOpen size={16} />
                    <span>Recommended Training</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {rec.resources.length > 0 ? rec.resources.map((res: any) => (
                      <div key={res.id} className="p-4 bg-slate-800/50 rounded-xl border border-slate-700 flex items-center justify-between group hover:border-primary transition-colors">
                        <div className="flex items-center space-x-4">
                          <div className="p-3 bg-slate-700 rounded-lg group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                            {res.type === 'pack' ? <Play size={20} /> : <ExternalLink size={20} />}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-200">{res.name}</h4>
                            <p className="text-xs text-secondary">{res.focus_area}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-mono bg-slate-900 px-2 py-1 rounded text-accent">
                            {res.code_or_url}
                          </span>
                        </div>
                      </div>
                    )) : (
                      <p className="text-secondary text-sm italic py-4">
                        No specific workshop maps found for these mistakes. Check out the generic "Ground Shots" training pack in-game.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-surface rounded-2xl border-2 border-dashed border-slate-700 p-20 text-center">
          <p className="text-secondary text-lg mb-6">You haven't recorded any games yet.</p>
          <a
            href="/record"
            className="inline-block bg-primary hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Record Your First Game
          </a>
        </div>
      )}
    </div>
  );
};

export default Recommendations;
