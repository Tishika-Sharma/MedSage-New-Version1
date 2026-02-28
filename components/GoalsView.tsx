import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Goal } from '../types';
import { Button } from './Button';

export const GoalsView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [buddyName, setBuddyName] = useState('Luna');
  const [activeStrategy, setActiveStrategy] = useState<{ id: string, text: string } | null>(null);
  const [editingProgressId, setEditingProgressId] = useState<string | null>(null);
  const [globalInsight, setGlobalInsight] = useState<string>('Analyzing your missions...');
  const [isThinking, setIsThinking] = useState(false);
  const [recentlyUpdatedId, setRecentlyUpdatedId] = useState<string | null>(null);
  
  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Goal['category']>('health');
  const [targetValue, setTargetValue] = useState(0);
  const [targetUnit, setTargetUnit] = useState('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');

  const userId = localStorage.getItem('medsage_user_id') || '';

  const fetchData = async () => {
    const data = await api.getGoals(userId);
    setGoals(data);
    setLoading(false);
  };

  const fetchGlobalInsight = async () => {
    setIsThinking(true);
    const insight = await api.getGlobalGoalInsight(userId);
    setGlobalInsight(insight);
    setIsThinking(false);
  };

  useEffect(() => { 
    fetchData();
    fetchGlobalInsight();
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetValue || !targetUnit) return;
    
    await api.createGoal(userId, {
      title,
      category,
      target_value: targetValue,
      target_unit: targetUnit,
      deadline,
      description,
      frequency: 'daily'
    });
    
    setTitle('');
    setCategory('health');
    setTargetValue(0);
    setTargetUnit('');
    setDeadline('');
    setDescription('');
    setIsAdding(false);
    await fetchData();
    await fetchGlobalInsight();
  };

  const getStrategy = async (goal: Goal) => {
    if (activeStrategy?.id === goal.goal_id) {
      setActiveStrategy(null);
      return;
    }
    const strategy = await api.getGoalStrategy(goal);
    setActiveStrategy({ id: goal.goal_id, text: strategy });
  };

  const handleUpdateProgress = async (goalId: string, value: number) => {
    setRecentlyUpdatedId(goalId);
    await api.updateGoalProgress(userId, goalId, value);
    
    setGoals(prev => prev.map(g => g.goal_id === goalId ? { 
      ...g, 
      current_progress: value,
      progress_percentage: Math.min(100, Math.round((value / g.target_value) * 100)),
      status: value >= g.target_value ? 'completed' : 'active'
    } : g));

    // Clear visual feedback after animation duration
    setTimeout(() => setRecentlyUpdatedId(null), 1000);
  };

  const handleDelete = async (goalId: string) => {
    if (confirm("Abandon this quest goal?")) {
      await api.deleteGoal(userId, goalId);
      fetchData();
      fetchGlobalInsight();
    }
  };

  return (
    <Layout activeTab="goals" onNavigate={onNavigate} onLogout={onLogout} title="Life Missions">
      <div className="max-w-6xl mx-auto space-y-12 pb-24 animate-in fade-in duration-500">
        
        {/* Header Hero */}
        <div className="bg-slate-900 rounded-[56px] p-12 text-white relative overflow-hidden shadow-2xl">
           <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
           <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="flex items-center gap-10">
                <div className="w-24 h-24 bg-emerald-500 rounded-[32px] flex items-center justify-center text-5xl shadow-2xl shadow-emerald-500/20">🎯</div>
                <div>
                  <h3 className="text-4xl font-black mb-2 tracking-tighter">Set Your Sights</h3>
                  <p className="text-slate-400 font-bold max-w-sm">Define your long-term milestones. Every goal achieved increases your biological legacy.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAdding(!isAdding)}
                className={`px-10 py-5 rounded-[28px] font-black text-lg shadow-2xl transition-all active:scale-95 ${isAdding ? 'bg-slate-800 text-slate-400' : 'brand-gradient text-white hover:brightness-105'}`}
              >
                {isAdding ? 'Close Portal' : 'New Mission'}
              </button>
           </div>
        </div>

        {/* Global AI Analysis Header */}
        <div className="bg-white/40 backdrop-blur-xl rounded-[48px] p-10 border border-white/60 shadow-xl flex items-center gap-8 group hover:scale-[1.01] transition-all">
          <div className="w-20 h-20 bg-emerald-50 rounded-[28px] flex items-center justify-center text-4xl shadow-inner border border-emerald-100/50 animate-buddy">🐣</div>
          <div className="flex-1 space-y-2">
            <h4 className="text-[10px] font-black uppercase text-emerald-600 tracking-[0.4em] flex items-center gap-3">
              <span className="w-6 h-[2px] bg-emerald-500/30 rounded-full"></span>
              {buddyName}'s Mission Forecast
            </h4>
            <p className={`text-xl font-bold text-slate-800 leading-relaxed italic ${isThinking ? 'animate-pulse opacity-50' : ''}`}>
              "{globalInsight}"
            </p>
          </div>
          <button onClick={fetchGlobalInsight} disabled={isThinking} className="p-4 bg-emerald-50 rounded-2xl hover:bg-emerald-100 transition-colors text-emerald-600">
            <svg className={`w-6 h-6 ${isThinking ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
        </div>

        {isAdding && (
          <div className="vibe-card p-12 bg-white animate-in slide-in-from-top-4 duration-500 border-2 border-emerald-100">
             <form onSubmit={handleCreate} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Mission Title</label>
                      <input 
                        required className="w-full p-6 bg-slate-50 rounded-[28px] font-bold border-2 border-transparent focus:bg-white focus:border-emerald-200 outline-none transition-all"
                        placeholder="e.g. Conquer Everest Base Camp"
                        value={title} onChange={e => setTitle(e.target.value)}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Category</label>
                      <select 
                        className="w-full p-6 bg-slate-50 rounded-[28px] font-bold border-2 border-transparent focus:bg-white focus:border-emerald-200 outline-none appearance-none cursor-pointer"
                        value={category} onChange={e => setCategory(e.target.value as any)}
                      >
                         <option value="health">Biological Health</option>
                         <option value="fitness">Physical Power</option>
                         <option value="mental_health">Mind Balance</option>
                         <option value="lifestyle">Habitual Rhythm</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Target Quantity</label>
                      <input 
                        type="number" required className="w-full p-6 bg-slate-50 rounded-[28px] font-bold border-2 border-transparent focus:bg-white focus:border-emerald-200 outline-none"
                        value={targetValue} onChange={e => setTargetValue(parseFloat(e.target.value))}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Target Unit</label>
                      <input 
                        required className="w-full p-6 bg-slate-50 rounded-[28px] font-bold border-2 border-transparent focus:bg-white focus:border-emerald-200 outline-none"
                        placeholder="e.g. kg, km, hours, days"
                        value={targetUnit} onChange={e => setTargetUnit(e.target.value)}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Quest Deadline (Optional)</label>
                      <input 
                        type="date" className="w-full p-6 bg-slate-50 rounded-[28px] font-bold border-2 border-transparent focus:bg-white focus:border-emerald-200 outline-none"
                        value={deadline} onChange={e => setDeadline(e.target.value)}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Lore / Description</label>
                      <textarea 
                        className="w-full p-6 bg-slate-50 rounded-[28px] font-bold border-2 border-transparent focus:bg-white focus:border-emerald-200 outline-none min-h-[100px]"
                        placeholder="Why is this mission important?"
                        value={description} onChange={e => setDescription(e.target.value)}
                      />
                   </div>
                </div>
                <div className="flex justify-end gap-4">
                   <Button type="submit" className="px-12 py-5 text-lg font-black rounded-[32px] brand-gradient shadow-2xl active:scale-95 transition-all">Launch Mission</Button>
                </div>
             </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {goals.map(goal => (
             <div 
               key={goal.goal_id} 
               className={`vibe-card group relative overflow-hidden flex flex-col p-10 transition-all duration-500 border-2 ${
                 recentlyUpdatedId === goal.goal_id 
                   ? 'border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.2)] scale-[1.02]' 
                   : goal.status === 'completed' 
                   ? 'border-emerald-500/30 bg-emerald-50/10' 
                   : 'border-transparent bg-white'
               }`}
             >
                <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-10 -mr-12 -mt-12 transition-all group-hover:opacity-20 ${
                   goal.category === 'fitness' ? 'bg-orange-500' :
                   goal.category === 'mental_health' ? 'bg-indigo-500' : 'bg-emerald-500'
                }`}></div>
                
                <div className="flex justify-between items-start mb-8">
                   <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm ${
                      goal.category === 'fitness' ? 'bg-orange-50 text-orange-500' :
                      goal.category === 'mental_health' ? 'bg-indigo-50 text-indigo-500' : 'bg-emerald-50 text-emerald-500'
                   }`}>
                      {goal.category === 'fitness' ? '💪' : goal.category === 'mental_health' ? '🧠' : '🧬'}
                   </div>
                   <div className="flex gap-2">
                      <button 
                        onClick={() => getStrategy(goal)} 
                        className={`p-2 rounded-xl transition-all ${activeStrategy?.id === goal.goal_id ? 'bg-emerald-500 text-white shadow-lg' : 'bg-white border-2 border-slate-50 text-slate-400 hover:text-emerald-500'}`}
                        title="AI Mission Briefing"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      </button>
                      {goal.status === 'completed' ? (
                        <div className="animate-in zoom-in duration-500 flex items-center">
                          <span className="px-4 py-1.5 bg-emerald-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-200">Quest Complete</span>
                        </div>
                      ) : (
                        <button onClick={() => handleDelete(goal.goal_id)} className="text-slate-200 hover:text-red-400 transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </button>
                      )}
                   </div>
                </div>

                <div className="flex-1 space-y-4">
                   {activeStrategy?.id === goal.goal_id ? (
                     <div className="p-4 bg-emerald-50/50 rounded-2xl border-2 border-emerald-100 animate-in zoom-in-95 duration-300">
                        <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                           <span className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] text-white">🐣</span>
                           Mission Briefing
                        </p>
                        <p className="text-xs font-bold text-slate-700 leading-relaxed italic">
                           {activeStrategy.text}
                        </p>
                     </div>
                   ) : (
                     <>
                       <div>
                          <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] mb-1">{goal.category.replace('_', ' ')} Quest</p>
                          <h4 className="text-xl font-black text-slate-800 leading-tight group-hover:text-emerald-600 transition-colors">{goal.title}</h4>
                       </div>
                       
                       <div className="space-y-3">
                          <div className="flex justify-between items-end px-1">
                             <span className="text-[10px] font-black text-slate-400 uppercase">Progress</span>
                             <span className={`text-lg font-black transition-colors ${recentlyUpdatedId === goal.goal_id ? 'text-emerald-500' : 'text-slate-800'}`}>
                               {goal.current_progress} / {goal.target_value} 
                               <span className="text-[10px] opacity-40 ml-1">{goal.target_unit}</span>
                             </span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                             <div 
                               className={`h-full transition-all duration-1000 ease-out ${goal.status === 'completed' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'brand-gradient'}`}
                               style={{ width: `${goal.progress_percentage}%` }}
                             ></div>
                          </div>
                          
                          {/* Inline Progress Update */}
                          {editingProgressId === goal.goal_id ? (
                            <div className="space-y-4 pt-4 animate-in slide-in-from-top-2">
                               <input 
                                 type="range" 
                                 min="0" 
                                 max={goal.target_value} 
                                 step={goal.target_value / 100}
                                 className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                 value={goal.current_progress}
                                 onChange={(e) => handleUpdateProgress(goal.goal_id, parseFloat(e.target.value))}
                               />
                               <div className="flex gap-2">
                                  <input 
                                    type="number"
                                    className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-center outline-none focus:border-emerald-500"
                                    value={goal.current_progress}
                                    onChange={(e) => handleUpdateProgress(goal.goal_id, parseFloat(e.target.value) || 0)}
                                  />
                                  <button 
                                    onClick={() => setEditingProgressId(null)}
                                    className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md hover:bg-emerald-600 transition-colors"
                                  >
                                    Done
                                  </button>
                               </div>
                            </div>
                          ) : (
                            <p className="text-[10px] font-medium text-slate-400 italic">"{goal.description || 'Continuous biological improvement mission'}"</p>
                          )}
                       </div>
                     </>
                   )}
                </div>

                <div className="mt-10 pt-6 border-t border-slate-50 flex justify-between items-center">
                   <div className="text-left">
                      <p className="text-[9px] font-black uppercase text-slate-300 tracking-widest">Horizon</p>
                      <p className="text-xs font-bold text-slate-600">{goal.deadline ? new Date(goal.deadline).toLocaleDateString() : 'Continuous'}</p>
                   </div>
                   {goal.status !== 'completed' && editingProgressId !== goal.goal_id && (
                     <button 
                        onClick={() => setEditingProgressId(goal.goal_id)}
                        className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all hover:bg-emerald-600"
                     >
                        Update Progress
                     </button>
                   )}
                   {goal.status === 'completed' && (
                     <div className="w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center animate-in zoom-in duration-700 delay-300">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"/></svg>
                     </div>
                   )}
                </div>
             </div>
           ))}
           {!goals.length && !isAdding && (
             <div className="col-span-full py-32 text-center bg-slate-50/50 rounded-[56px] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center space-y-6">
                <span className="text-6xl grayscale opacity-30">🏔️</span>
                <div className="space-y-2">
                   <p className="text-slate-400 font-black italic uppercase tracking-widest text-[10px]">No Active Missions Found</p>
                   <p className="text-slate-400 text-xs font-medium max-w-xs">Your biological potential is untapped. Create your first mission to begin your legendary quest.</p>
                </div>
                <button onClick={() => setIsAdding(true)} className="px-8 py-3 bg-white text-emerald-600 border-2 border-emerald-100 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:bg-emerald-50 transition-all">Start Questing</button>
             </div>
           )}
        </div>
      </div>
    </Layout>
  );
};