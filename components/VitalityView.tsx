
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Button } from './Button';
import { UserProfile } from '../types';

export const VitalityView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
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

  if (loading) return null;

  return (
    <Layout activeTab="vitality" onNavigate={onNavigate} onLogout={onLogout} title="Body Stats">
      <div className="max-w-4xl mx-auto space-y-8 pb-24 animate-in fade-in duration-500">
        <div className="bg-emerald-600 rounded-[40px] p-10 text-white relative overflow-hidden shadow-xl">
           <div className="relative z-10">
              <h3 className="text-3xl font-black mb-2">My Body Stats</h3>
              <p className="text-emerald-50 font-medium">Keep track of your basics to see how your health changes.</p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <VitalityCard label="Weight" value={`${profile?.personal_info.weight_kg || 0} kg`} icon="⚖️" />
           <VitalityCard label="Height" value={`${profile?.personal_info.height_cm || 0} cm`} icon="📏" />
           <VitalityCard label="Blood Type" value={profile?.personal_info.blood_type || 'Unknown'} icon="🩸" />
        </div>

        <section className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
           <h4 className="font-black text-slate-800 mb-8">Basic Info</h4>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <label className="text-xs font-black text-slate-400 uppercase block mb-3">Weight (kg)</label>
                <input type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={profile?.personal_info.weight_kg || ''} onChange={e => setProfile({...profile!, personal_info: {...profile!.personal_info, weight_kg: parseFloat(e.target.value)}})} />
              </div>
              <div>
                <label className="text-xs font-black text-slate-400 uppercase block mb-3">Age</label>
                <input type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={profile?.personal_info.age || ''} onChange={e => setProfile({...profile!, personal_info: {...profile!.personal_info, age: parseInt(e.target.value)}})} />
              </div>
           </div>
        </section>

        {profile?.personal_info.gender === 'female' && (
           <section className="bg-pink-50 rounded-[32px] p-8 border border-pink-100 shadow-sm">
              <h4 className="font-black text-slate-800 mb-6 flex items-center gap-3">🌸 Women's Health</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-black text-pink-600 block mb-2 px-1">Last Cycle Start</label>
                  <input type="date" className="w-full p-4 bg-white border border-pink-100 rounded-2xl outline-none" value={profile?.womens_health_data?.last_cycle_start || ''} onChange={e => setProfile({...profile, womens_health_data: {...profile.womens_health_data!, last_cycle_start: e.target.value}})} />
                </div>
                <p className="text-xs font-medium text-pink-800 py-4 italic">I'll use this to give you better health tips.</p>
              </div>
           </section>
        )}

        {profile?.personal_info.gender === 'male' && (
           <section className="bg-blue-50 rounded-[32px] p-8 border border-blue-100 shadow-sm">
              <h4 className="font-black text-slate-800 mb-6 flex items-center gap-3">🔋 Men's Health</h4>
              <div>
                <label className="text-xs font-black text-blue-600 block mb-2 px-1">Energy Markers (Optional)</label>
                <input type="number" placeholder="Level" className="w-full p-4 bg-white border border-blue-100 rounded-2xl outline-none" value={profile?.mens_health_data?.testosterone_level || ''} onChange={e => setProfile({...profile, mens_health_data: {...profile.mens_health_data!, testosterone_level: parseFloat(e.target.value)}})} />
              </div>
           </section>
        )}

        <div className="flex justify-end pt-4">
           <Button onClick={handleSave} isLoading={isSaving} className="px-12 py-5 text-lg rounded-2xl brand-gradient font-black shadow-xl">
             Save My Info
           </Button>
        </div>
      </div>
    </Layout>
  );
};

const VitalityCard = ({ label, value, icon }: any) => (
  <div className="bg-white p-8 rounded-3xl border border-slate-50 shadow-sm flex items-center gap-5 hover:border-emerald-200 transition-all">
    <div className="text-3xl bg-slate-50 p-3 rounded-2xl">{icon}</div>
    <div>
      <p className="text-[10px] font-black uppercase text-slate-400 mb-1">{label}</p>
      <p className="text-2xl font-black text-slate-900">{value}</p>
    </div>
  </div>
);
