
import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';

interface Msg { role: 'user' | 'assistant'; text: string; time: string }

export const TherapyView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [moodBefore, setMoodBefore] = useState<number | null>(null);
  const [moodAfter, setMoodAfter] = useState<number | null>(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [buddyName, setBuddyName] = useState('Luna');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: 'user', text: userMsg, time: now }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.getConsultation(localStorage.getItem('medsage_user_id') || '', userMsg, 'therapy');
      setMessages(prev => [...prev, { role: 'assistant', text: res.answer, time: now }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: "I'm holding space for you. Take your time.", time: now }]);
    } finally {
      setLoading(false);
    }
  };

  if (!sessionStarted) {
    return (
      <Layout activeTab="chat" onNavigate={onNavigate} onLogout={onLogout} title="Wellness Sanctuary">
        <div className="max-w-2xl mx-auto flex flex-col items-center justify-center py-16 text-center animate-in zoom-in-95 duration-700 h-[calc(100vh-200px)]">
          <div className="w-32 h-32 bg-indigo-50 rounded-full flex items-center justify-center text-6xl mb-12 animate-float shadow-xl shadow-indigo-100">🕊️</div>
          <h3 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Peace Begins Here</h3>
          <p className="text-slate-500 mb-12 max-w-sm font-bold leading-relaxed">Let's take a deep breath together. Before we begin, how is your inner world feeling right now?</p>
          <div className="flex flex-wrap gap-4 w-full mb-12 justify-center">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
              <button 
                key={n} 
                onClick={() => setMoodBefore(n)} 
                className={`w-12 h-12 rounded-[24px] font-black transition-all border-2 flex items-center justify-center ${moodBefore === n ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl scale-110' : 'bg-white border-slate-100 text-slate-400 hover:border-indigo-200'}`}
              >
                {n}
              </button>
            ))}
          </div>
          <button 
            disabled={moodBefore === null}
            onClick={() => setSessionStarted(true)}
            className="px-14 py-6 bg-slate-900 text-white rounded-[40px] font-black shadow-2xl disabled:opacity-30 hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-widest"
          >
            Enter Safe Space
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout activeTab="chat" onNavigate={onNavigate} onLogout={onLogout} title="Sanctuary of Calm">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8 h-[calc(100vh-180px)] animate-in fade-in duration-1000">
        
        {/* Calming Sidebar */}
        <aside className="hidden lg:flex flex-col gap-6">
          <div className="happy-card p-8 wellness-gradient border-none shadow-none">
            <h5 className="text-[10px] font-black uppercase text-indigo-500 tracking-widest mb-4">Luna's Comfort</h5>
            <p className="text-xs font-bold text-slate-600 italic leading-relaxed">
              "Every breath is a new beginning. I'm here to listen, without judgment, for as long as you need."
            </p>
          </div>
          <div className="happy-card p-8 bg-emerald-50/40 border-none shadow-none">
            <h5 className="text-[10px] font-black uppercase text-emerald-600 tracking-widest mb-4">Anchor Points</h5>
            <div className="space-y-4">
               <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-emerald-400 rounded-full animate-ping"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase">Focusing...</span>
               </div>
               <p className="text-[10px] font-bold text-slate-500">Notice three things you can hear right now.</p>
            </div>
          </div>
        </aside>

        {/* Chat Sanctuary */}
        <div className="lg:col-span-3 flex flex-col happy-card overflow-hidden bg-white/60 backdrop-blur-2xl border-white shadow-2xl relative">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between sticky top-0 z-10 bg-white/40 backdrop-blur-md">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-indigo-100 rounded-[20px] flex items-center justify-center text-3xl">🌱</div>
               <div>
                  <h4 className="text-sm font-black text-slate-800 tracking-tight">{buddyName}'s Presence</h4>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">End-to-End Private</p>
               </div>
            </div>
            <button onClick={() => setSessionStarted(false)} className="px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:brightness-110">Close Space</button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-12 space-y-10 custom-scrollbar">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                <span className="text-6xl mb-8">🕯️</span>
                <p className="font-bold text-sm tracking-tight">The silence is yours. Speak when you feel ready.</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 duration-700`}>
                <div className={`max-w-[80%] p-8 shadow-sm text-sm font-bold leading-relaxed tracking-tight ${
                  m.role === 'user' 
                    ? 'bg-slate-900 text-white organic-bubble-user' 
                    : 'bg-indigo-50/50 text-slate-700 organic-bubble-ai border border-indigo-100/50'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start px-2">
                 <div className="flex gap-3 items-center">
                    <div className="w-16 h-2 bg-indigo-100 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-400 w-1/2 animate-shimmer origin-left"></div>
                    </div>
                    <span className="text-[9px] font-black uppercase text-indigo-300 tracking-[0.2em]">{buddyName} is reflecting...</span>
                 </div>
              </div>
            )}
          </div>

          <div className="p-10 bg-white/40 border-t border-slate-50 sticky bottom-0 backdrop-blur-md">
            <div className="flex gap-4 max-w-4xl mx-auto">
              <input 
                className="flex-1 p-6 bg-white border-2 border-slate-50 rounded-[32px] outline-none focus:border-indigo-100 transition-all font-bold text-sm shadow-inner"
                placeholder="Share your thoughts softly..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
              />
              <button onClick={handleSend} className="w-16 h-16 bg-slate-900 text-white rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%) scaleX(0.5); }
          50% { transform: translateX(50%) scaleX(1); }
          100% { transform: translateX(200%) scaleX(0.5); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite ease-in-out;
        }
      `}</style>
    </Layout>
  );
};
