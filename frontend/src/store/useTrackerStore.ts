import { create } from 'zustand';
import api from '../services/api';

interface User {
  id: number;
  username: string;
  email: string;
}

interface Profile {
  id: number;
  user: User;
  platform: string;
  platform_identifier: string;
}

interface Mistake {
  id: number;
  name: string;
  description: string;
}

interface GameRecord {
  id: number;
  playlist: string;
  result: string;
  notes: string;
  recorded_at: string;
  mistakes: Mistake[];
}

interface StatSnapshot {
  id: number;
  playlist: string;
  mmr: number;
  tier_name: string;
  division: number;
  snapshot_date: string;
}

interface TrackerStore {
  profile: Profile | null;
  mistakes: Mistake[];
  games: GameRecord[];
  snapshots: StatSnapshot[];
  isLoading: boolean;
  
  fetchProfile: () => Promise<void>;
  fetchMistakes: () => Promise<void>;
  fetchGames: () => Promise<void>;
  fetchSnapshots: () => Promise<void>;
  recordGame: (data: any) => Promise<void>;
  syncStats: () => Promise<void>;
}

export const useTrackerStore = create<TrackerStore>((set, get) => ({
  profile: null,
  mistakes: [],
  games: [],
  snapshots: [],
  isLoading: false,

  fetchProfile: async () => {
    try {
      const response = await api.get('profiles/');
      // For now, take the first profile if exists
      if (response.data.length > 0) {
        set({ profile: response.data[0] });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  },

  fetchMistakes: async () => {
    try {
      const response = await api.get('mistakes/');
      set({ mistakes: response.data });
    } catch (error) {
      console.error('Error fetching mistakes:', error);
    }
  },

  fetchGames: async () => {
    try {
      const response = await api.get('games/');
      set({ games: response.data });
    } catch (error) {
      console.error('Error fetching games:', error);
    }
  },

  fetchSnapshots: async () => {
    try {
      const response = await api.get('snapshots/');
      set({ snapshots: response.data });
    } catch (error) {
      console.error('Error fetching snapshots:', error);
    }
  },

  recordGame: async (data: any) => {
    set({ isLoading: true });
    try {
      await api.post('games/', data);
      await get().fetchGames(); // Refresh games list
    } catch (error) {
      console.error('Error recording game:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  syncStats: async () => {
    const { profile } = get();
    if (!profile) return;
    
    set({ isLoading: true });
    try {
      await api.post(`profiles/${profile.id}/sync_stats/`);
      await get().fetchSnapshots(); // Refresh snapshots
    } catch (error) {
      console.error('Error syncing stats:', error);
    } finally {
      set({ isLoading: false });
    }
  },
}));
