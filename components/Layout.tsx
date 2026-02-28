
import React, { useState, useEffect } from 'react';
import { Logo } from './Logo';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onNavigate: (page: any) => void;
  onLogout: () => void;
  title: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onNavigate, onLogout, title }) => {
  const [buddyName, setBuddyName] = useState('Luna');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [gender, setGender] = useState<string>('other');
  const [isSyncing, setIsSyncing] = useState(false);
  
  useEffect(() => {
    const userGender = localStorage.getItem('medsage_user_gender');
    console.log('Layout: User gender from localStorage:', userGender);
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
    if (userGender && userGender.toLowerCase() === 'female') {
      setGender('female');
    } else {
      setGender(userGender || 'other');
    }

    // Simulate real-time sync heartbeat
    const interval = setInterval(() => {
      setIsSyncing(true);
      setTimeout(() => setIsSyncing(false), 1500);
    }, 30000);
    return () => clearInterval(interval);
  }, [activeTab]);

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'protocol', label: "My Daily Plan", icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'profile', label: "My Profile", icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    ...(gender === 'female' ? [{ id: 'womens_health', label: 'Cycle Protocol', icon: 'M12 8c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm0 2c-2.21 0-4 1.79-4 4v2h8v-2c0-2.21-1.79-4-4-4zm6.172-4.172a.5.5 0 11.707-.707l-.707.707zM5.465 4.293a.5.5 0 00-.707.707l.707-.707z', isHighlight: true }] : []),
    { id: 'chat', label: `Chat with ${buddyName}`, icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
    { type: 'separator', label: 'My Tracking' },
    { id: 'meals', label: 'Food & Meals', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { id: 'workouts', label: 'My Exercise', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { id: 'meds', label: 'Meds & Supplements', icon: 'M19.423 15.641a4.499 4.499 0 11-6.364-6.364 4.5 4.5 0 016.364 6.364z M7.5 7.5a3 3 0 100-6 3 3 0 000 6z' },
    { id: 'mindset', label: 'Mood & Mind', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
    { type: 'separator', label: 'Records' },
    { id: 'documents', label: 'My Files', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { id: 'timeline', label: 'My History', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-white no-select">
      <aside className={`fixed inset-y-0 left-0 z-[150] w-72 glass-sidebar transition-all duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
        <div className="p-8 flex items-center gap-4 mb-4">
           <Logo size={42} className="cursor-pointer" onClick={() => onNavigate('dashboard')} />
           <span className="text-xl font-display font-black text-black">MedSage</span>
        </div>
        
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 custom-scrollbar h-[calc(100vh-180px)] pb-10">
          {navItems.map((item: any, idx) => {
            if (item.type === 'separator') {
              return <div key={idx} className="px-5 pt-8 pb-3 text-[10px] font-black uppercase tracking-[0.4em] text-emerald-600/40">{item.label}</div>;
            }
            const isActive = activeTab === item.id;
            const isHighlight = item.isHighlight && isActive;
            return (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-200 font-bold text-sm ${
                  isActive 
                    ? isHighlight
                      ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-200' 
                      : 'bg-blue-green-gradient text-white shadow-lg'
                    : 'text-neutral-500 hover:text-black hover:bg-emerald-50'
                }`}
              >
                <svg className={`w-5 h-5 ${isActive ? 'text-white' : isHighlight ? 'text-rose-500' : 'text-emerald-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon || ''} />
                </svg>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-emerald-50">
          <button onClick={onLogout} className="w-full py-4 rounded-xl text-neutral-400 hover:text-red-600 transition-all font-bold text-xs uppercase tracking-widest">
            Log Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-white">
        <header className="h-20 bg-white/80 backdrop-blur-md px-10 flex items-center justify-between border-b border-emerald-50 sticky top-0 z-[100]">
          <div className="flex items-center gap-6">
             <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16m-7 6h7" /></svg>
             </button>
             <h2 className="text-xl font-display font-black text-black tracking-tight">{title}</h2>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-100">
                <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-slate-300'}`}></div>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{isSyncing ? 'Syncing...' : 'Secure'}</span>
             </div>
             <button 
                onClick={() => onNavigate('settings')}
                className="w-10 h-10 rounded-full bg-sky-50 border border-sky-100 flex items-center justify-center hover:bg-sky-100 transition-all"
             >
                <Logo size={24} />
             </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="max-w-6xl mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
};
