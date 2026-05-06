import React, { useState, useEffect } from 'react';
import { useTrackerStore } from '../store/useTrackerStore';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, AlertCircle, Save } from 'lucide-react';

const RecordGame: React.FC = () => {
  const { mistakes, fetchMistakes, recordGame, profile, fetchProfile, isLoading } = useTrackerStore();
  const navigate = useNavigate();

  const [playlist, setPlaylist] = useState('2v2');
  const [result, setResult] = useState('win');
  const [selectedMistakes, setSelectedMistakes] = useState<number[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchMistakes();
    if (!profile) fetchProfile();
  }, []);

  const toggleMistake = (id: number) => {
    setSelectedMistakes(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      alert("Please set up your profile in Settings first.");
      return;
    }

    await recordGame({
      profile: profile.id,
      playlist,
      result,
      mistake_ids: selectedMistakes,
      notes
    });

    navigate('/');
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Record Match</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Playlist Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-secondary uppercase tracking-wider">Playlist</label>
            <div className="flex space-x-2">
              {['1v1', '2v2', '3v3'].map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlaylist(p)}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                    playlist === p 
                      ? 'border-primary bg-primary/10 text-primary' 
                      : 'border-slate-700 bg-surface text-secondary hover:border-slate-600'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Result Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-secondary uppercase tracking-wider">Result</label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setResult('win')}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border-2 transition-all ${
                  result === 'win' 
                    ? 'border-green-500 bg-green-500/10 text-green-500' 
                    : 'border-slate-700 bg-surface text-secondary hover:border-slate-600'
                }`}
              >
                <CheckCircle size={20} />
                <span>Win</span>
              </button>
              <button
                type="button"
                onClick={() => setResult('loss')}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg border-2 transition-all ${
                  result === 'loss' 
                    ? 'border-red-500 bg-red-500/10 text-red-500' 
                    : 'border-slate-700 bg-surface text-secondary hover:border-slate-600'
                }`}
              >
                <XCircle size={20} />
                <span>Loss</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mistake Cards */}
        <div className="space-y-4">
          <label className="text-sm font-medium text-secondary uppercase tracking-wider flex items-center space-x-2">
            <AlertCircle size={16} />
            <span>Mistakes Made</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mistakes.map(m => (
              <div
                key={m.id}
                onClick={() => toggleMistake(m.id)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedMistakes.includes(m.id)
                    ? 'border-accent bg-accent/5'
                    : 'border-slate-700 bg-surface hover:border-slate-600'
                }`}
              >
                <h3 className={`font-bold mb-1 ${selectedMistakes.includes(m.id) ? 'text-accent' : 'text-slate-100'}`}>
                  {m.name}
                </h3>
                <p className="text-sm text-secondary line-clamp-2">{m.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-secondary uppercase tracking-wider">Notes (Optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-surface border-2 border-slate-700 rounded-lg p-4 text-slate-100 focus:border-primary focus:outline-none min-h-[100px]"
            placeholder="What went wrong? Any specific moments?"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !profile}
          className="w-full py-4 bg-primary hover:bg-blue-600 disabled:bg-slate-700 text-white font-bold rounded-lg flex items-center justify-center space-x-2 transition-colors"
        >
          <Save size={20} />
          <span>{isLoading ? 'Saving...' : 'Record Game & Get AI Advice'}</span>
        </button>
      </form>
    </div>
  );
};

export default RecordGame;
