import React, { useState, useEffect } from 'react';
import { useTrackerStore } from '../store/useTrackerStore';
import { User, Globe, Save } from 'lucide-react';
import api from '../services/api';

const Settings: React.FC = () => {
  const { profile, fetchProfile } = useTrackerStore();
  const [platform, setPlatform] = useState('epic');
  const [identifier, setIdentifier] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (profile) {
      setPlatform(profile.platform);
      setIdentifier(profile.platform_identifier);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (profile) {
        await api.patch(`profiles/${profile.id}/`, {
          platform,
          platform_identifier: identifier
        });
      } else {
        // Create new profile (Assuming user ID 1 for now as we don't have full auth)
        await api.post('profiles/', {
          user: 1, 
          platform,
          platform_identifier: identifier
        });
      }
      await fetchProfile();
      alert("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Error saving settings.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <div className="bg-surface rounded-2xl border border-slate-700 shadow-xl p-8">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-lg font-bold flex items-center space-x-2">
              <User size={20} className="text-primary" />
              <span>Rocket League Profile</span>
            </h2>
            <p className="text-secondary text-sm">
              Enter your platform and ID to sync your MMR and ranks from Tracker Network.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-secondary uppercase tracking-wider">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full bg-slate-800 border-2 border-slate-700 rounded-lg p-3 text-slate-100 focus:border-primary focus:outline-none"
            >
              <option value="epic">Epic Games</option>
              <option value="steam">Steam</option>
              <option value="psn">PlayStation Network</option>
              <option value="xbox">Xbox</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-secondary uppercase tracking-wider">Platform Identifier</label>
            <div className="relative">
              <Globe className="absolute left-3 top-3.5 text-slate-500" size={18} />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. your_epic_id"
                className="w-full bg-slate-800 border-2 border-slate-700 rounded-lg p-3 pl-10 text-slate-100 focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-3 bg-primary hover:bg-blue-600 disabled:bg-slate-700 text-white font-bold rounded-lg flex items-center justify-center space-x-2 transition-colors"
          >
            <Save size={20} />
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </form>
      </div>

      <div className="mt-8 p-6 bg-primary/10 border border-primary/20 rounded-xl">
        <h3 className="font-bold text-primary mb-2 italic">Note on API Access</h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          The Tracker Network (TRN) API requires an API key. For this development version, 
          the system is using mock data. Once a production API key is approved, 
          real-time syncing will be enabled.
        </p>
      </div>
    </div>
  );
};

export default Settings;
