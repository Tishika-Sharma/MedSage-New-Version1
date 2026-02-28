
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
// Fix: Import CustomHabit from types instead of services/api
import { CustomHabit } from '../types';

export const HabitTracker: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [habits, setHabits] = useState<CustomHabit[]>([]);
  const [completedToday, setCompletedToday] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState<string>('Crunching habit data...');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [buddyName, setBuddyName] = useState('Luna');
  
  const [isAdding, setIsAdding] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState('✨');

  useEffect(() => { 
    fetchData();
    getInsight();
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
  }, []);

  const fetchData = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const date = new Date().toISOString().split('T')[0];
    const [h, t] = await Promise.all([api.getCustomHabits(userId), api.getHabitsByDate(userId, date)]);
    setHabits(h);
    setCompletedToday(t);
    setLoading(false);
  };

  const getInsight = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    setIsRefreshing(true);
    const insight = await api.getHabitInsights(userId);
    setAiInsight(insight);
    setIsRefreshing(false);
  };

  const toggleHabit = async (id: string) => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const isCompleted = !completedToday.includes(id);
    await api.logHabit(userId, id, isCompleted);
    setCompletedToday(prev => isCompleted ? [...prev, id] : prev.filter(hid => hid !== id));
  };

  return (
    <Layout activeTab="habits" onNavigate={onNavigate} onLogout={onLogout} title="Daily Quest Board">
      <div className="max-w-6xl mx-auto space-y-12 pb-24 animate-in fade-in">
        
        {/* Habit Summary + Insight */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-1 bg-emerald-600 rounded-[48px] p-10 text-white shadow-2xl relative overflow-hidden group">
              <h3 className="text-2xl font-black mb-2">Today's Pulse</h3>
              <p className="text-emerald-100 font-medium text-sm mb-8">Maintain your streak to build biological permanence.</p>
              <div className="text-6xl font-black">{completedToday.length} / {habits.length}</div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] mt-4 opacity-60">Quest Progress</p>
           </div>
           
           <div className="lg:col-span-2 bg-white/50 backdrop-blur-xl border-2 border-white/60 rounded-[48px] p-10 flex flex-col justify-center relative group hover:shadow-2xl transition-all duration-500">
              <div className="absolute top-8 right-8 cursor-pointer hover:rotate-12 transition-transform" onClick={getInsight}>
                 <svg className={`w-6 h-6 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              </div>
              <h4 className="text-[10px] font-black uppercase text-emerald-600 tracking-[0.4em] mb-6 flex items-center gap-3">
                  <span className="w-6 h-[2.5px] bg-emerald-500/40 rounded-full"></span>
                  {buddyName}'s Habit Insight
              </h4>
              <p className={`text-2xl font-bold text-slate-800 leading-relaxed italic ${isRefreshing ? 'opacity-30' : ''}`}>
                 "{aiInsight}"
              </p>
              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white rounded-[32px] shadow-2xl border-4 border-emerald-50 flex items-center justify-center text-5xl animate-buddy pointer-events-none">🐣</div>
           </div>
        </div>

        {/* Checkbox Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {habits.map(h => (
             <button 
              key={h.id} 
              onClick={() => toggleHabit(h.id)}
              className={`p-8 rounded-[40px] border-2 transition-all flex items-center justify-between group ${completedToday.includes(h.id) ? 'bg-emerald-50 border-emerald-500 shadow-xl shadow-emerald-500/10' : 'bg-white border-slate-50 hover:border-emerald-200'}`}
             >
                <div className="flex items-center gap-5">
                   <span className="text-4xl group-hover:rotate-12 transition-transform">{h.icon}</span>
                   <div className="text-left">
                      <p className={`font-black text-lg ${completedToday.includes(h.id) ? 'text-emerald-900' : 'text-slate-700'}`}>{h.name}</p>
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Daily Goal</p>
                   </div>
                </div>
                <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${completedToday.includes(h.id) ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-100'}`}>
                  {completedToday.includes(h.id) && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>
             </button>
           ))}
           <button onClick={() => setIsAdding(true)} className="p-8 rounded-[40px] border-4 border-dashed border-slate-100 text-slate-300 font-black hover:border-emerald-100 hover:text-emerald-500 transition-all flex flex-col items-center justify-center gap-2">
             <span className="text-3xl">➕</span>
             <span>Add Quest</span>
           </button>
        </div>
      </div>
    </Layout>
  );
};
