
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Button } from './Button';
import { UserProfile } from '../types';

export const LifestyleView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const userId = localStorage.getItem('medsage_user_id') || '';
      const data = await api.getProfile(userId);
      setProfile(data);
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      await api.saveProfile(profile.user_id, profile);
    } finally {
      setIsSaving(false);
    }
  };

  const updateLifestyle = (key: string, value: any) => {
    if (!profile) return;
    setProfile({
      ...profile,
      lifestyle: {
        ...profile.lifestyle,
        [key]: value
      }
    });
  };

  if (loading) return null;

  return (
    <Layout activeTab="lifestyle" onNavigate={onNavigate} onLogout={onLogout} title="Daily Lifestyle">
      <div className="max-w-4xl mx-auto space-y-8 pb-24 animate-in fade-in duration-500">
        <div className="bg-teal-600 rounded-[40px] p-10 text-white relative overflow-hidden shadow-2xl shadow-teal-100">
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
           <div className="relative z-10">
              <h3 className="text-3xl font-black mb-2">Daily Habits</h3>
              <p className="text-teal-50 font-medium">Small daily choices compound into massive long-term vitality gains.</p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <section className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center text-xl">🥗</div>
                <h4 className="font-black text-slate-800">Fueling Strategy</h4>
              </div>
              <div className="grid grid-cols-2 gap-3">
                 {['balanced', 'vegetarian', 'vegan', 'keto', 'paleo', 'other'].map(diet => (
                   <button
                    key={diet}
                    onClick={() => updateLifestyle('diet_type', diet)}
                    className={`py-3 rounded-2xl font-bold text-xs capitalize transition-all border ${
                      profile?.lifestyle.diet_type === diet
                        ? 'bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-100'
                        : 'bg-white border-slate-100 text-slate-400 hover:border-teal-200'
                    }`}
                   >
                     {diet}
                   </button>
                 ))}
              </div>
           </section>

           <section className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center text-xl">🏃</div>
                <h4 className="font-black text-slate-800">Movement Flow</h4>
              </div>
              <div className="space-y-3">
                 {['none', '1-2 days', '3-4 days', '5+ days'].map(freq => (
                   <button
                    key={freq}
                    onClick={() => updateLifestyle('exercise_frequency', freq)}
                    className={`w-full py-4 px-6 rounded-2xl font-bold text-sm capitalize transition-all border flex items-center justify-between group ${
                      profile?.lifestyle.exercise_frequency === freq
                        ? 'bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-100'
                        : 'bg-white border-slate-100 text-slate-400 hover:border-teal-200'
                    }`}
                   >
                     {freq === 'none' ? 'Rest/Sedentary' : freq}
                     {profile?.lifestyle.exercise_frequency === freq && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                   </button>
                 ))}
              </div>
           </section>
        </div>

        <div className="flex justify-end pt-4">
           <button 
            onClick={handleSave} 
            disabled={isSaving}
            className="px-10 py-4 text-lg rounded-2xl brand-gradient text-white font-black shadow-xl shadow-emerald-100 flex items-center gap-3 active:scale-95 transition-all"
           >
             {isSaving && <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
             Update Habits
           </button>
        </div>
      </div>
    </Layout>
  );
};
