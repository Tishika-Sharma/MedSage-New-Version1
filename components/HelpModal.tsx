
import React, { useState } from 'react';
import { api } from '../services/api';

interface HelpModalProps {
  onClose: () => void;
  onNavigate: (page: string) => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const faqs = [
    { q: "How do I update my weight?", a: "Go to the 'Character Vault' (Profile) and use the 'Body Mass' slider.", page: 'profile' },
    { q: "Where can I log my gym session?", a: "Navigate to 'Activity Logs' in the sidebar.", page: 'workouts' },
    { q: "How do I set a health goal?", a: "Click on 'Objectives' in the side menu to launch a new mission.", page: 'goals' }
  ];

  const handleQuery = async () => {
    if (!query.trim()) return;
    setLoading(true);
    const userId = localStorage.getItem('medsage_user_id') || '';
    const res = await api.getConsultation(userId, query, 'help');
    setAnswer(res.answer);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-[40px] shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        <div className="p-10 border-b border-slate-50 flex justify-between items-center">
          <h3 className="text-2xl font-black text-slate-800 tracking-tight">Support Center</h3>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all">×</button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-emerald-600 tracking-[0.4em]">Frequently Asked</h4>
            <div className="grid grid-cols-1 gap-3">
              {faqs.map((faq, i) => (
                <button 
                   key={i} 
                   onClick={() => { onNavigate(faq.page); onClose(); }}
                   className="text-left p-5 rounded-2xl bg-slate-50 border border-transparent hover:border-emerald-200 transition-all group"
                >
                  <p className="font-bold text-slate-800 mb-1">{faq.q}</p>
                  <p className="text-xs text-slate-500 font-medium">{faq.a}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-emerald-600 tracking-[0.4em]">Ask for Guidance</h4>
            <div className="space-y-4">
              <div className="flex gap-3">
                <input 
                  className="flex-1 p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:bg-white focus:border-emerald-200 transition-all"
                  placeholder="Where do I find...?"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
                />
                <button onClick={handleQuery} className="px-6 bg-slate-900 text-white rounded-2xl font-black">Ask</button>
              </div>
              {loading && <p className="text-xs font-bold text-emerald-500 animate-pulse">Navigating system resources...</p>}
              {answer && (
                <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100 text-sm font-bold text-slate-700 leading-relaxed italic animate-in zoom-in-95">
                  "{answer}"
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
