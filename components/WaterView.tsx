import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { WaterLog } from '../types';

export const WaterView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [log, setLog] = useState<WaterLog | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchLog = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const data = await api.getWaterToday(userId);
    setLog(data);
    setLoading(false);
  };

  useEffect(() => { fetchLog(); }, []);

  const addWater = async (amount: number) => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    await api.logWater(userId, amount);
    fetchLog();
  };

  if (loading) return null;

  const percent = Math.min(100, (log?.total_ml || 0) / (log?.target_ml || 2000) * 100);

  return (
    <Layout activeTab="water" onNavigate={onNavigate} onLogout={onLogout} title="Drink Water">
      <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 pb-24">
        
        {/* Header */}
        <div className="clinical-glass p-10 bg-white border-black/5 shadow-sm rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-10">
           <div className="text-center md:text-left space-y-4">
              <h3 className="text-3xl font-display font-bold text-slate-900">Today's Intake</h3>
              <p className="text-slate-500 font-medium max-w-xs">Stay hydrated to keep your energy high and your focus sharp.</p>
              <div className="flex items-center gap-6 pt-2">
                 <div className="text-5xl font-display font-bold text-emerald-600">{log?.total_ml} <span className="text-sm font-bold text-slate-400">ml</span></div>
                 <div className="h-10 w-px bg-slate-100"></div>
                 <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Goal</p>
                    <p className="text-lg font-bold text-slate-700">{log?.target_ml} ml</p>
                 </div>
              </div>
           </div>
           
           <div className="relative w-40 h-40">
              <svg className="w-full h-full -rotate-90">
                 <circle cx="80" cy="80" r="70" stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
                 <circle cx="80" cy="80" r="70" stroke="#10b981" strokeWidth="12" fill="transparent" strokeDasharray={440} strokeDashoffset={440 - (440 * percent) / 100} strokeLinecap="round" className="transition-all duration-1000" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-3xl font-bold">{Math.round(percent)}%</span>
              </div>
           </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <WaterBtn amount={250} icon="🥛" label="Small Glass" onClick={() => addWater(250)} />
          <WaterBtn amount={500} icon="🥤" label="Large Bottle" onClick={() => addWater(500)} />
          <WaterBtn amount={750} icon="🍶" label="Training Flask" onClick={() => addWater(750)} />
          <WaterBtn amount={100} icon="💧" label="A Quick Sip" onClick={() => addWater(100)} />
        </div>

        {/* History */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 space-y-6">
              <h4 className="text-xl font-display font-bold text-slate-900 px-4">Recent Drinks</h4>
              <div className="space-y-3">
                {log?.entries.slice().reverse().map((e, i) => (
                  <div key={i} className="p-5 bg-white rounded-3xl border border-slate-100 shadow-sm flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center text-[10px] font-bold">
                        {e.time.split(' ')[0]}
                      </div>
                      <h5 className="font-bold text-slate-700">Water Intake</h5>
                    </div>
                    <span className="text-sm font-bold text-emerald-600">+{e.amount_ml} ml</span>
                  </div>
                ))}
                {!log?.entries.length && (
                  <div className="text-center py-16 bg-white rounded-[32px] border-2 border-dashed border-slate-100">
                    <p className="text-slate-400 font-medium">No drinks logged yet today.</p>
                  </div>
                )}
              </div>
           </div>
           
           <div className="space-y-6">
              <h4 className="text-xl font-display font-bold text-slate-900 px-4">My Stats</h4>
              <div className="clinical-glass p-8 bg-white border-black/5 rounded-[32px] space-y-6">
                 <div className="flex justify-between items-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Cups</p>
                    <p className="text-xl font-bold text-emerald-600">{log?.glasses_8oz || 0}</p>
                 </div>
                 <div className="h-px bg-slate-50"></div>
                 <p className="text-sm font-medium text-slate-500 leading-relaxed italic">
                    You're doing great! Keeping your water intake up helps you stay alert and focused all day.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </Layout>
  );
};

const WaterBtn = ({ amount, icon, label, onClick }: any) => (
  <button onClick={onClick} className="bg-white p-8 rounded-[36px] border border-slate-100 shadow-sm hover:shadow-md hover:translate-y-[-2px] active:scale-95 transition-all flex flex-col items-center gap-4 group">
    <span className="text-4xl group-hover:scale-110 transition-transform">{icon}</span>
    <div className="text-center">
       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">{label}</span>
       <span className="text-lg font-bold text-emerald-500">{amount}ml</span>
    </div>
  </button>
);