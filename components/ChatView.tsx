import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Button } from './Button';
import { UserProfile } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const ChatView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [buddyName, setBuddyName] = useState('Luna');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch user profile for context
    const fetchProfile = async () => {
      try {
        const userId = localStorage.getItem('medsage_user_id');
        if (userId) {
          const profile = await api.getProfile(userId);
          setUserProfile(profile);
        }
      } catch (error) {
        console.error('Failed to load profile for context:', error);
      }
    };
    
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
    fetchProfile();
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg: Message = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const userId = localStorage.getItem('medsage_user_id');
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      // Pass user profile for personalized context
      const res = await api.getConsultation(userId, input, 'general', userProfile);
      
      if (res.success && res.answer) {
        setMessages(prev => [...prev, { role: 'assistant', content: res.answer, timestamp: new Date() }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: res.answer || "I'm here to help with your health questions!", timestamp: new Date() }]);
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I'm having trouble connecting right now. Please try again.", timestamp: new Date() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <Layout activeTab="chat" onNavigate={onNavigate} onLogout={onLogout} title={`Chat with ${buddyName}`}>
      <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-180px)] space-y-6 animate-in fade-in duration-700">
        
        <div className="flex-1 flex flex-col glass-card rounded-[40px] overflow-hidden bg-white border-emerald-50 shadow-xl">
            <div className="p-6 border-b border-emerald-50 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-blue-green-gradient rounded-2xl flex items-center justify-center text-2xl text-white">🤖</div>
                 <div>
                    <h4 className="text-base font-black text-black tracking-tight">{buddyName}</h4>
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Personal Health Guide</p>
                 </div>
              </div>
              <div className="flex items-center gap-2">
                 <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
                 <span className="text-[10px] font-black uppercase text-slate-400">Secure Connection</span>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar bg-sky-50/20">
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <span className="text-6xl mb-6">👋</span>
                  <h3 className="text-3xl font-display font-black text-black tracking-tighter">Hi there!</h3>
                  <p className="text-slate-500 max-w-sm mt-4 text-base font-medium leading-relaxed">
                    Ask me about nutrition, exercise, sleep, stress, or anything health-related. I'm {buddyName} - your personal health buddy! 💚
                  </p>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                  <div className={`max-w-[80%] rounded-[28px] px-8 py-5 text-base font-medium shadow-md ${
                    m.role === 'user' 
                      ? 'bg-sky-600 text-white translate-x-2' 
                      : 'bg-white text-black border border-emerald-100 -translate-x-2 whitespace-pre-wrap'
                  }`}>
                    {/* Support formatted text with line breaks and emphasis */}
                    {m.content.split('\n').map((line, idx) => {
                      // Handle bold text (e.g., **bold**)
                      const boldSplit = line.split(/\*\*(.*?)\*\*/);
                      return (
                        <div key={idx} className="mb-2 last:mb-0">
                          {boldSplit.map((part, i) => 
                            i % 2 === 1 ? <span key={i} className="font-black">{part}</span> : part
                          )}
                        </div>
                      );
                    })}
                    <div className={`text-[8px] font-black uppercase mt-3 tracking-widest ${m.role === 'user' ? 'text-white/50' : 'text-slate-300'}`}>
                      {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-emerald-100 rounded-full px-6 py-3 flex gap-1.5 items-center shadow-sm">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-8 border-t border-emerald-50 bg-white">
              <div className="flex gap-4 max-w-4xl mx-auto items-center">
                <input 
                  className="flex-1 px-8 py-5 bg-slate-50 rounded-[32px] font-bold outline-none border-2 border-transparent focus:bg-white focus:border-sky-200 transition-all text-black"
                  placeholder={`Type a question for ${buddyName}...`}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                />
                <button 
                  onClick={handleSend} 
                  disabled={!input.trim() || isTyping}
                  className="w-16 h-16 bg-blue-green-gradient text-white rounded-[24px] shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-20"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              </div>
            </div>
          </div>
      </div>
    </Layout>
  );
};