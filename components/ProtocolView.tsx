
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { ProtocolSchedule } from '../types';
import { Button } from './Button';

export const ProtocolView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [protocol, setProtocol] = useState<ProtocolSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [buddyName, setBuddyName] = useState('Luna');
  const [isSyncing, setIsSyncing] = useState(false);
  const [summaryReport, setSummaryReport] = useState<string | null>(null);
  
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customTime, setCustomTime] = useState('09:00 AM');
  const [customCategory, setCustomCategory] = useState<ProtocolSchedule['category']>('exercise');

  const userId = localStorage.getItem('medsage_user_id') || '';

  const fetchData = async () => {
    setLoading(true);
    const data = await api.getDailyProtocol(userId);
    setProtocol(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
  }, []);

  const toggleComplete = async (id: string, current: boolean) => {
    setProtocol(prev => prev.map(item => item.id === id ? { ...item, is_completed: !current } : item));
    await api.updateProtocolStatus(userId, id, !current);
  };

  const handleGenerateReport = async () => {
    setIsSyncing(true);
    const report = await api.generateHealthSummaryReport(userId);
    setSummaryReport(report);
    setIsSyncing(false);
  };

  const handleAddCustom = async () => {
    if (!customTitle.trim()) return;
    await api.addCustomRoutineItem(userId, {
      activity: customTitle,
      time: customTime,
      category: customCategory
    });
    setCustomTitle('');
    setIsAddingCustom(false);
    await fetchData();
  };

  if (loading) return (
    <Layout activeTab="protocol" onNavigate={onNavigate} onLogout={onLogout} title="My Day">
      <div className="flex flex-col h-[60vh] items-center justify-center space-y-8">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-t-emerald-400 rounded-full animate-spin"></div>
        </div>
        <p className="text-sm font-bold text-slate-400">Planning your day...</p>
      </div>
    </Layout>
  );

  const completedCount = protocol.filter(p => p.is_completed).length;
  const progress = protocol.length > 0 ? (completedCount / protocol.length) * 100 : 0;

  return (
    <Layout activeTab="protocol" onNavigate={onNavigate} onLogout={onLogout} title="Today's Plan">
      <div className="max-w-4xl mx-auto space-y-12 pb-32 animate-in fade-in duration-700">
        
        <div className="glass-card p-12 flex flex-col md:flex-row items-center gap-12 bg-white border border-slate-100 shadow-2xl rounded-[48px]">
           <div className="relative w-40 h-40 shrink-0">
              <svg className="w-full h-full -rotate-90">
                 <circle cx="80" cy="80" r="70" stroke="rgba(0,0,0,0.05)" strokeWidth="12" fill="transparent" />
                 <circle 
                   cx="80" cy="80" r="70" stroke="#10b981" strokeWidth="14" fill="transparent" 
                   strokeDasharray={440} strokeDashoffset={440 - (440 * progress) / 100} 
                   strokeLinecap="round" className="transition-all duration-[1s] ease-out" 
                 />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-4xl font-display font-black text-black">{Math.round(progress)}%</span>
              </div>
           </div>

           <div className="flex-1 space-y-6 text-center md:text-left">
              <div className="space-y-2">
                <h3 className="text-3xl font-display font-black text-black tracking-tight">You're doing great!</h3>
                <p className="text-lg text-slate-600 font-medium leading-relaxed max-w-sm">
                  {buddyName} has chosen these steps to help you stay active and feel balanced today.
                </p>
              </div>
              
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                <button 
                  onClick={handleGenerateReport}
                  className="px-8 py-3 bg-black text-white rounded-[24px] font-bold text-sm shadow-lg hover:scale-105 transition-all"
                >
                  {isSyncing ? 'Writing report...' : 'Get My Daily Summary'}
                </button>
                <button 
                  onClick={() => setIsAddingCustom(!isAddingCustom)}
                  className="px-8 py-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-[24px] font-bold text-sm hover:bg-emerald-100 transition-all"
                >
                  {isAddingCustom ? 'Close' : 'Add Task'}
                </button>
              </div>
           </div>
        </div>

        {isAddingCustom && (
          <div className="glass-card p-10 bg-white border border-emerald-100 rounded-[40px] animate-in slide-in-from-top-4 duration-500 space-y-6">
             <h4 className="text-xl font-black text-black">New Routine Item</h4>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400">What is it?</label>
                   <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:bg-white text-black" placeholder="e.g. Read for 30 mins" value={customTitle} onChange={e => setCustomTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400">What time?</label>
                   <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:bg-white text-black" placeholder="e.g. 09:00 PM" value={customTime} onChange={e => setCustomTime(e.target.value)} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400">Category</label>
                   <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none text-black" value={customCategory} onChange={e => setCustomCategory(e.target.value as any)}>
                      <option value="meal">Food</option>
                      <option value="exercise">Movement</option>
                      <option value="recovery">Rest</option>
                      <option value="work">Focus</option>
                   </select>
                </div>
             </div>
             <Button onClick={handleAddCustom} className="w-full py-4 rounded-2xl">Add to My Schedule</Button>
          </div>
        )}

        {summaryReport && (
          <div className="glass-card p-10 bg-emerald-50 border border-emerald-100 shadow-lg animate-in zoom-in-95 relative rounded-[40px]">
             <button onClick={() => setSummaryReport(null)} className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-400 hover:text-rose-500 transition-all text-xl">×</button>
             <h4 className="text-xs font-black uppercase tracking-widest text-emerald-600 mb-6">{buddyName}'s Advice</h4>
             <div className="prose prose-emerald max-w-none">
                <div className="text-base font-medium leading-relaxed whitespace-pre-wrap text-slate-700">
                   {summaryReport}
                </div>
             </div>
          </div>
        )}

        <div className="relative space-y-10">
           <div className="absolute left-[31px] md:left-[41px] top-6 bottom-6 w-1 bg-emerald-100 rounded-full"></div>
           <div className="space-y-8 relative z-10">
              {protocol.map((item) => (
                <div key={item.id} className="group flex gap-8 items-start">
                   <div className="flex flex-col items-center shrink-0 pt-2">
                      <div className={`w-14 h-14 md:w-20 md:h-20 rounded-[28px] flex items-center justify-center font-display font-black text-xs md:text-sm transition-all duration-500 border-4 ${
                         item.is_completed 
                           ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg' 
                           : 'bg-white border-emerald-50 text-black shadow-sm'
                      }`}>
                         {item.time.replace(':00 ', ' ')}
                      </div>
                   </div>

                   <button 
                     onClick={() => toggleComplete(item.id, item.is_completed)}
                     className={`flex-1 p-8 glass-card border-slate-100 text-left transition-all duration-500 bg-white hover:bg-emerald-50 shadow-xl ${
                       item.is_completed ? 'opacity-50 scale-[0.98]' : 'hover:translate-x-2'
                     } rounded-[40px]`}
                   >
                      <div className="flex justify-between items-start mb-2">
                         <span className={`text-[9px] font-black uppercase tracking-widest ${item.is_completed ? 'text-emerald-500' : 'text-slate-400'}`}>
                           {item.category === 'meal' ? 'Nutrition' : 
                            item.category === 'exercise' ? 'Activity' : 
                            item.category === 'recovery' ? 'Relax' : item.category.toUpperCase()}
                         </span>
                         {item.is_completed && <span className="text-emerald-500 text-xl font-bold">✓ Done</span>}
                      </div>
                      <h5 className={`text-2xl font-black ${item.is_completed ? 'line-through text-slate-400' : 'text-black'}`}>
                         {item.activity}
                      </h5>
                      
                      {!item.is_completed && (
                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-start gap-3">
                           <span className="text-lg">✨</span>
                           <p className="text-xs font-bold text-slate-500 italic">
                             {item.category === 'supplement' ? 'This will help you feel better and stay strong.' : 
                              item.category === 'recovery' ? 'A small break to clear your mind.' :
                              item.category === 'meal' ? 'Healthy food gives you the best energy.' :
                              'Stick to your routine to build great habits!'}
                           </p>
                        </div>
                      )}
                   </button>
                </div>
              ))}
              
              {!protocol.length && (
                <div className="py-32 text-center glass-card border-dashed border-2 border-slate-200 bg-transparent flex flex-col items-center justify-center space-y-6 rounded-[56px]">
                   <div className="text-5xl opacity-20">✨</div>
                   <p className="text-slate-400 font-bold italic">Planning your perfect day...</p>
                   <Button onClick={fetchData} variant="outline">Refresh Plan</Button>
                </div>
              )}
           </div>
        </div>
      </div>
    </Layout>
  );
};
