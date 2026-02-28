
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { UserProfile, MarkerLog } from '../types';
import { Button } from './Button';

export const MensHealthView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [insight, setInsight] = useState<string>('Synthesizing performance data...');
  const [loading, setLoading] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  
  const [newLog, setNewLog] = useState<MarkerLog>({
    date: new Date().toISOString().split('T')[0],
    energy_level: 7,
    libido: 7,
    muscle_recovery: 7
  });

  const fetchAll = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const prof = await api.getProfile(userId);
    setProfile(prof);
    setLoading(false);
    
    setIsThinking(true);
    const i = await api.getMensHealthInsight(userId);
    setInsight(i);
    setIsThinking(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleLog = async () => {
    if (!profile) return;
    const userId = localStorage.getItem('medsage_user_id') || '';
    const updatedHistory = [...(profile.mens_health_data?.history || []), newLog];
    const updatedProfile = {
      ...profile,
      mens_health_data: { ...(profile.mens_health_data || { testosterone_level: 0 }), history: updatedHistory }
    };
    await api.saveProfile(userId, updatedProfile);
    setNewLog({ date: new Date().toISOString().split('T')[0], energy_level: 7, libido: 7, muscle_recovery: 7 });
    fetchAll();
  };

  if (loading) return null;

  return (
    <Layout activeTab="mens_health" onNavigate={onNavigate} onLogout={onLogout} title="Marker Protocol">
      <div className="max-w-6xl mx-auto space-y-10 pb-24 stagger-in">
        
        {/* Men's Header */}
        <div className="happy-card p-10 bg-gradient-to-br from-white to-blue-50/20 flex flex-col md:flex-row items-center gap-10">
           <div className="w-40 h-40 rounded-3xl border-8 border-blue-100 flex items-center justify-center text-5xl bg-white shadow-xl shadow-blue-50 animate-float">🔋</div>
           <div className="flex-1 space-y-4 text-center md:text-left">
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">Performance Record</h3>
              <p className="text-slate-500 font-bold max-w-lg leading-relaxed">
                By monitoring biological markers like recovery velocity and energy levels, Luna optimizes your training volume to prevent central nervous system fatigue.
              </p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                 <div className="px-5 py-2.5 bg-white rounded-2xl border border-blue-100 flex items-center gap-2 shadow-sm">
                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                    <span className="text-[10px] font-black uppercase text-blue-500">Biological Optimization On</span>
                 </div>
              </div>
           </div>
        </div>

        {/* AI Insight Section */}
        <div className="happy-card p-8 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
           <div className="flex items-center gap-6">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-3xl animate-buddy">🧬</div>
              <div className="flex-1 space-y-1">
                 <h4 className="text-[10px] font-black uppercase text-blue-400 tracking-widest">Luna's Marker Insight</h4>
                 <p className={`text-lg font-bold italic ${isThinking ? 'opacity-30' : ''}`}>
                    "{insight}"
                 </p>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
           <section className="space-y-6">
              <h4 className="text-xl font-black text-slate-800 px-4">Daily Markers</h4>
              <div className="happy-card p-8 space-y-8">
                 <div className="space-y-4">
                    <div className="flex justify-between items-center px-1">
                       <label className="text-[10px] font-black uppercase text-slate-400">Energy Level</label>
                       <span className="text-xl font-black text-blue-600">{newLog.energy_level}/10</span>
                    </div>
                    <input type="range" min="1" max="10" className="w-full accent-blue-600 h-2 bg-slate-100 rounded-full appearance-none" value={newLog.energy_level} onChange={e => setNewLog({...newLog, energy_level: parseInt(e.target.value)})} />
                 </div>
                 <div className="space-y-4">
                    <div className="flex justify-between items-center px-1">
                       <label className="text-[10px] font-black uppercase text-slate-400">Muscle Recovery Velocity</label>
                       <span className="text-xl font-black text-emerald-600">{newLog.muscle_recovery}/10</span>
                    </div>
                    <input type="range" min="1" max="10" className="w-full accent-emerald-500 h-2 bg-slate-100 rounded-full appearance-none" value={newLog.muscle_recovery} onChange={e => setNewLog({...newLog, muscle_recovery: parseInt(e.target.value)})} />
                 </div>
                 <Button onClick={handleLog} className="w-full py-5 brand-gradient">Commit Marker Log</Button>
              </div>

              <div className="space-y-3">
                 {profile.mens_health_data?.history?.slice().reverse().map((entry, i) => (
                   <div key={i} className="p-5 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-slate-50 rounded-2xl flex flex-col items-center justify-center text-slate-600 font-black">
                            <span className="text-[10px]">{new Date(entry.date).toLocaleString('default', { month: 'short' })}</span>
                            <span className="text-sm">{new Date(entry.date).getDate()}</span>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Energy {entry.energy_level}/10</p>
                            <h5 className="font-bold text-slate-800">Recovery {entry.muscle_recovery}/10</h5>
                         </div>
                      </div>
                   </div>
                 ))}
              </div>
           </section>

           <section className="space-y-6">
              <h4 className="text-xl font-black text-slate-800 px-4">Configuration</h4>
              <div className="happy-card p-8 border-dashed border-2 border-slate-100 bg-transparent space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400">Serum Testosterone (ng/dL)</label>
                    <input 
                      type="number" 
                      className="w-full p-4 bg-white border border-slate-100 rounded-2xl font-bold" 
                      placeholder="e.g. 650"
                      value={profile.mens_health_data?.testosterone_level || ''} 
                      onChange={e => {
                        const updated = { ...profile, mens_health_data: { ...(profile.mens_health_data || { history: [] }), testosterone_level: parseFloat(e.target.value) } };
                        api.saveProfile(profile.user_id, updated);
                        setProfile(updated);
                      }}
                    />
                 </div>
              </div>
           </section>
        </div>
      </div>
    </Layout>
  );
};
