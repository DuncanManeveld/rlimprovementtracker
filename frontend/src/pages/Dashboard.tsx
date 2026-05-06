import React, { useEffect } from 'react';
import { useTrackerStore } from '../store/useTrackerStore';
import { RefreshCcw, TrendingUp, Trophy, History } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { 
    profile, fetchProfile, 
    snapshots, fetchSnapshots, 
    games, fetchGames,
    syncStats, isLoading 
  } = useTrackerStore();

  useEffect(() => {
    fetchProfile();
    fetchSnapshots();
    fetchGames();
  }, []);

  const latestSnapshots = snapshots.reduce((acc: any, curr) => {
    if (!acc[curr.playlist] || new Date(curr.snapshot_date) > new Date(acc[curr.playlist].snapshot_date)) {
      acc[curr.playlist] = curr;
    }
    return acc;
  }, {});

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Player Dashboard</h1>
          <p className="text-secondary">Welcome back, {profile?.user.username || 'Player'}</p>
        </div>
        <button
          onClick={syncStats}
          disabled={isLoading || !profile}
          className="flex items-center space-x-2 bg-surface hover:bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 transition-colors"
        >
          <RefreshCcw size={18} className={isLoading ? 'animate-spin' : ''} />
          <span>{isLoading ? 'Syncing...' : 'Sync Stats'}</span>
        </button>
      </div>

      {/* MMR Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['1v1', '2v2', '3v3'].map(playlist => {
          const snapshot = latestSnapshots[playlist];
          return (
            <div key={playlist} className="bg-surface p-6 rounded-2xl border border-slate-700 shadow-xl">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <TrendingUp size={24} />
                </div>
                <span className="text-xs font-bold text-secondary uppercase tracking-widest">{playlist}</span>
              </div>
              {snapshot ? (
                <>
                  <h3 className="text-2xl font-bold mb-1">{snapshot.mmr} MMR</h3>
                  <p className="text-secondary flex items-center space-x-2">
                    <Trophy size={14} className="text-accent" />
                    <span>{snapshot.tier_name}</span>
                  </p>
                </>
              ) : (
                <p className="text-secondary italic">No data yet</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent Games */}
      <div className="bg-surface rounded-2xl border border-slate-700 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-700 flex items-center space-x-2">
          <History size={20} className="text-primary" />
          <h2 className="text-xl font-bold">Recent Match History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800/50 text-secondary text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Playlist</th>
                <th className="px-6 py-4 font-medium">Result</th>
                <th className="px-6 py-4 font-medium">Mistakes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {games.length > 0 ? games.map((game) => (
                <tr key={game.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 text-sm text-secondary">
                    {new Date(game.recorded_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 font-medium">{game.playlist}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                      game.result === 'win' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                    }`}>
                      {game.result}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-2">
                      {game.mistakes.map(m => (
                        <span key={m.id} className="px-2 py-1 bg-slate-700 rounded text-xs">
                          {m.name}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-secondary italic">
                    No games recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
