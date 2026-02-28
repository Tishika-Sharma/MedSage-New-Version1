
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Button } from './Button';
import { UserProfile } from '../types';

export const MindsetView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [timer, setTimer] = useState(120);
  const [journal, setJournal] = useState('');
  
  const gratitudePrompts = [
    "What made you smile today?",
    "Tell me about a small win you had.",
    "Who are you happy to have in your life?",
    "What is one thing you like about yourself today?"
  ];

  const moodEmojis = [
    { label: 'Happy', emoji: '🤩', val: 10, color: 'bg-emerald-500' },
    { label: 'Good', emoji: '😌', val: 8, color: 'bg-teal-500' },
    { label: 'Okay', emoji: '😐', val: 5, color: 'bg-sky-500' },
    { label: 'Tired', emoji: '🥱', val: 3, color: 'bg-blue-500' },
    { label: 'Sad', emoji: '😔', val: 1, color: 'bg-indigo-500' },
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      const userId = localStorage.getItem('medsage_user_id') || '';
      const data = await api.getProfile(userId);
      setProfile(data);
      setLoading(false);
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    let interval: any;
    if (isResetting && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0) {
      setIsResetting(false);
      setTimer(120);
    }
    return () => clearInterval(interval);
  }, [isResetting, timer]);

  const updateMindset = (key: string, value: any) => {
    if (!profile) return;
    setProfile({
      ...profile,
      mental_health_data: { 
        ...(profile.mental_health_data || { sleep_hours: 8, stress_level: 'low', mood_score: 7, daily_notes: '' }), 
        [key]: value 
      }
    });
  };

  const handleSave = async () => {
    if (!profile) return;
    setIsSaving(true);
    const updatedProfile = {
      ...profile,
      mental_health_data: {
        ...profile.mental_health_data!,
        daily_notes: (profile.mental_health_data?.daily_notes || '') + '\n' + journal
      }
    };
    await api.saveProfile(profile.user_id, updatedProfile);
    setIsSaving(false);
    setJournal('');
    alert('Entry saved! Great job.');
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-white"><div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <Layout activeTab="mindset" onNavigate={onNavigate} onLogout={onLogout} title="Mood & Mind">
      
      {isResetting && (
        <div className="fixed inset-0 z-[1000] timer-screen flex flex-col items-center justify-center p-10 animate-in fade-in duration-1000">
           <div className="text-center space-y-12 max-w-lg">
              <h2 className="text-5xl font-display font-black tracking-tight text-emerald-700">Mindful Reset</h2>
              <div className="w-72 h-72 rounded-full border-[12px] border-emerald-100 bg-white flex items-center justify-center text-8xl font-display font-black shadow-2xl floating-glow text-emerald-600">
                {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
              </div>
              <p className="text-2xl text-slate-500 font-medium">Breathe in... Breathe out... Relax.</p>
              <button onClick={() => setIsResetting(false)} className="px-10 py-4 bg-red-50 text-red-600 rounded-full font-black text-sm uppercase tracking-widest hover:bg-red-100 transition-all">Stop Timer</button>
           </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-12 pb-32 animate-in fade-in">
        
        {/* Reset Header */}
        <div className="glass-card p-12 rounded-[48px] bg-gradient-to-r from-emerald-500 to-teal-500 text-white flex flex-col md:flex-row items-center justify-between gap-10 overflow-hidden relative shadow-2xl">
           <div className="relative z-10 space-y-2">
              <h3 className="text-4xl font-display font-black tracking-tighter text-white">Mindful Pause</h3>
              <p className="text-white/90 font-medium max-w-sm">Take a 2-minute breathing break to reset your mind and body.</p>
           </div>
           <button onClick={() => setIsResetting(true)} className="relative z-10 px-12 py-6 bg-white text-emerald-600 rounded-[32px] font-black text-sm uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all">Start Meditation</button>
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full -mr-20 -mt-20"></div>
        </div>

        {/* Mood Selector */}
        <div className="space-y-6">
           <div className="flex items-center justify-between px-4">
              <h4 className="text-xl font-display font-black text-black">How do you feel right now?</h4>
              <span className="text-[10px] font-black uppercase text-emerald-600">Current: {profile?.mental_health_data?.mood_score || 'Not set'} / 10</span>
           </div>
           <div className="flex justify-between gap-4 p-10 glass-card rounded-[48px] bg-white border-emerald-100 shadow-xl overflow-x-auto custom-scrollbar">
              {moodEmojis.map(m => (
                <button 
                  key={m.val} 
                  onClick={() => updateMindset('mood_score', m.val)}
                  className={`flex-1 min-w-[110px] flex flex-col items-center gap-4 p-6 rounded-[32px] transition-all border-2 ${profile?.mental_health_data?.mood_score === m.val ? `${m.color} border-transparent text-white scale-110 shadow-2xl` : 'bg-slate-50 border-slate-200 hover:bg-emerald-50 hover:border-emerald-200'}`}
                >
                   <span className="text-6xl">{m.emoji}</span>
                   <span className={`text-[10px] font-black uppercase tracking-widest ${profile?.mental_health_data?.mood_score === m.val ? 'text-white' : 'text-slate-500'}`}>{m.label}</span>
                </button>
              ))}
           </div>
        </div>

        {/* Journal Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
           <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center justify-between px-4">
                 <h4 className="text-xl font-display font-black text-black">Daily Gratitude Journal</h4>
                 <p className="text-[10px] font-black uppercase text-slate-400">{journal.length} Characters</p>
              </div>
              <div className="glass-card p-10 rounded-[48px] bg-gradient-to-br from-emerald-50 to-white border-emerald-200 space-y-6 shadow-lg">
                 <textarea 
                   className="w-full min-h-[300px] p-8 bg-white rounded-[32px] font-medium text-lg text-black border-2 border-emerald-200 focus:border-emerald-400 outline-none transition-all resize-none shadow-md focus:shadow-lg"
                   placeholder="Write down things you are thankful for today... 🙏"
                   value={journal}
                   onChange={e => setJournal(e.target.value)}
                 />
                 <div className="flex justify-between items-center">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">💚 Private & Secure</p>
                    <Button onClick={handleSave} isLoading={isSaving} className="px-12 py-5 rounded-[24px] bg-emerald-600 text-white font-black hover:bg-emerald-700 transition-all shadow-lg">🎯 Save Entry</Button>
                 </div>
              </div>
           </div>

           <div className="lg:col-span-4 space-y-6">
              <h4 className="text-xl font-display font-black text-black px-4">Reflection Prompts</h4>
              <div className="space-y-4">
                 {gratitudePrompts.map((p, i) => (
                   <div key={i} className="glass-card p-6 rounded-[28px] bg-gradient-to-br from-sky-50 to-cyan-50 border-sky-200 shadow-sm hover:shadow-md transition-all cursor-help group">
                      <p className="text-sm font-bold text-sky-900 leading-relaxed italic">✨ "{p}"</p>
                   </div>
                 ))}
              </div>
              <div className="glass-card p-8 rounded-[40px] bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 space-y-3">
                 <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-700">💡 Benefits of Gratitude</h5>
                 <p className="text-xs font-medium leading-relaxed text-slate-700">Gratitude journaling reduces stress and improves sleep quality. Your future self will thank you! 🌟</p>
              </div>
           </div>
        </div>

      </div>
    </Layout>
  );
};
