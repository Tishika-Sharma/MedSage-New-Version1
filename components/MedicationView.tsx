import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Medication } from '../types';
import { Button } from './Button';

export const MedicationView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [type, setType] = useState<'pill' | 'liquid' | 'powder'>('pill');
  const [category, setCategory] = useState<'medicine' | 'supplement'>('medicine');
  const [buddyName, setBuddyName] = useState('Luna');
  const [stackAdvice, setStackAdvice] = useState<string>('Looking at your list now...');
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    fetch();
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
  }, []);

  const fetch = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const data = await api.getMedications(userId);
    setMeds(data);
    setLoading(false);
    updateAdvice();
  };

  const updateAdvice = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    setIsThinking(true);
    const advice = await api.getSupplementTips(userId);
    setStackAdvice(advice);
    setIsThinking(false);
  };

  const addMed = async () => {
    if (!name.trim()) return;
    const userId = localStorage.getItem('medsage_user_id') || '';
    // We store the type/category in notes for this mock implementation
    await api.addMedication(userId, { 
      name, 
      dosage, 
      frequency: 'Daily',
      notes: `${category}|${type}` 
    });
    setName('');
    setDosage('');
    await fetch();
  };

  const removeMed = async (id: string) => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    await api.removeMedication(userId, id);
    await fetch();
  };

  const getIcon = (notes?: string) => {
    const t = notes?.split('|')[1] || 'pill';
    if (t === 'liquid') return '💧';
    if (t === 'powder') return '🧪';
    return '💊';
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-white"><div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <Layout activeTab="meds" onNavigate={onNavigate} onLogout={onLogout} title="Meds & Supplements">
      <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-40">
        
        {/* Friendly Header */}
        <div className="bg-blue-green-gradient rounded-[48px] p-12 text-white shadow-xl flex flex-col md:flex-row items-center gap-10 relative overflow-hidden">
          <div className="w-32 h-32 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-6xl shadow-inner border border-white/30">💊</div>
          <div className="space-y-4 flex-1 text-center md:text-left">
            <h3 className="text-4xl font-display font-black tracking-tight leading-tight text-white">My Daily Intake</h3>
            <p className="text-white/80 text-lg font-medium max-w-xl">Keep track of your medicines and supplements to stay on top of your health goals.</p>
          </div>
        </div>

        {/* AI Advice Section */}
        <div className="glass-card rounded-[40px] p-10 flex flex-col lg:flex-row items-center gap-8 border-sky-100 bg-white shadow-sm hover:border-emerald-200 transition-all">
          <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center text-4xl shadow-sm border border-emerald-100 animate-buddy shrink-0">🐣</div>
          <div className="flex-1 space-y-2 text-center lg:text-left">
             <h4 className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">
               {buddyName}'s Friendly Tip
             </h4>
             <p className={`text-xl font-bold text-slate-800 italic leading-relaxed ${isThinking ? 'opacity-30' : ''}`}>
               "{stackAdvice}"
             </p>
          </div>
          <button onClick={updateAdvice} disabled={isThinking} className="p-4 bg-sky-50 text-sky-600 rounded-2xl hover:bg-sky-100 active:scale-95 transition-all shadow-sm">
            <svg className={`w-6 h-6 ${isThinking ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Add Form */}
          <div className="lg:col-span-4 space-y-6">
            <h4 className="text-xl font-display font-black text-black px-4">Add New Item</h4>
            <div className="glass-card rounded-[40px] p-10 space-y-8 bg-white border-sky-50 shadow-sm">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Category</label>
                <div className="flex gap-2">
                  <button onClick={() => setCategory('medicine')} className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${category === 'medicine' ? 'bg-black text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>Medicine</button>
                  <button onClick={() => setCategory('supplement')} className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${category === 'supplement' ? 'bg-black text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>Supplement</button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Name</label>
                <input className="w-full p-5 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-sky-100 outline-none transition-all text-black" placeholder="e.g. Vitamin D3" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Dosage</label>
                <input className="w-full p-5 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-sky-100 outline-none transition-all text-black" placeholder="e.g. 5000 IU" value={dosage} onChange={e => setDosage(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Form</label>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => setType('pill')} className={`py-3 rounded-xl text-lg transition-all ${type === 'pill' ? 'bg-sky-100 border-sky-300' : 'bg-slate-50 border-transparent'} border-2`}>💊</button>
                  <button onClick={() => setType('liquid')} className={`py-3 rounded-xl text-lg transition-all ${type === 'liquid' ? 'bg-sky-100 border-sky-300' : 'bg-slate-50 border-transparent'} border-2`}>💧</button>
                  <button onClick={() => setType('powder')} className={`py-3 rounded-xl text-lg transition-all ${type === 'powder' ? 'bg-sky-100 border-sky-300' : 'bg-slate-50 border-transparent'} border-2`}>🧪</button>
                </div>
              </div>
              <Button onClick={addMed} className="w-full py-5 text-sm font-black rounded-3xl shadow-lg">Save to My List</Button>
            </div>
          </div>

          {/* List Display */}
          <div className="lg:col-span-8 space-y-6">
             <h4 className="text-xl font-display font-black text-black px-4">My Daily List</h4>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {meds.map((m) => {
                  const isSupplement = m.notes?.startsWith('supplement');
                  return (
                    <div key={m.medication_id} className={`glass-card rounded-[40px] p-8 flex flex-col justify-between group hover:border-sky-200 transition-all bg-white border-slate-100 shadow-sm`}>
                      <div className="flex justify-between items-start">
                         <div className={`w-16 h-16 ${isSupplement ? 'bg-emerald-50 text-emerald-600' : 'bg-sky-50 text-sky-600'} rounded-[24px] flex items-center justify-center text-3xl font-bold group-hover:scale-110 transition-transform`}>
                           {getIcon(m.notes)}
                         </div>
                         <button onClick={() => removeMed(m.medication_id)} className="text-[10px] font-black uppercase text-slate-300 hover:text-red-500 transition-colors">Delete</button>
                      </div>
                      <div className="mt-8">
                         <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${isSupplement ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>
                              {isSupplement ? 'Supplement' : 'Medicine'}
                            </span>
                         </div>
                         <h5 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">{m.name}</h5>
                         <p className="text-sm text-slate-500 font-bold mt-2">{m.dosage}</p>
                      </div>
                    </div>
                  );
                })}
                {!meds.length && (
                  <div className="col-span-full py-32 text-center border-4 border-dashed border-slate-100 rounded-[56px] flex flex-col items-center justify-center space-y-6">
                     <span className="text-7xl opacity-20">🍃</span>
                     <div className="space-y-1">
                        <p className="text-slate-900 font-black text-xl">Your list is empty.</p>
                        <p className="text-slate-400 font-medium">Add your daily vitamins and meds to see them here.</p>
                     </div>
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};