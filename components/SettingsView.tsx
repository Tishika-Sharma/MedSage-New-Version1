
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Button } from './Button';
import { Logo } from './Logo';
import { HelpModal } from './HelpModal';

export const SettingsView: React.FC<{ 
  onNavigate: (p: any) => void; 
  onLogout: () => void;
  theme: string;
  onThemeChange: (t: any) => void;
}> = ({ onNavigate, onLogout, theme, onThemeChange }) => {
  const [buddyName, setBuddyName] = useState('Luna');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [passiveTracking, setPassiveTracking] = useState(true);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
    setUserName(localStorage.getItem('medsage_user_name') || 'User');
    setUserEmail(localStorage.getItem('medsage_user_email') || 'user@example.com');
  }, []);

  const handleSavePreferences = async () => {
    setIsSaving(true);
    localStorage.setItem('medsage_buddy_name', buddyName);
    await new Promise(r => setTimeout(r, 800));
    setIsSaving(false);
    alert("Preferences updated.");
  };

  const clearAppData = () => {
    const userId = localStorage.getItem('medsage_user_id');
    if (!userId) return;
    Object.keys(localStorage).forEach(storageKey => {
      if (storageKey.startsWith(`water_${userId}`) || storageKey.startsWith(`meals_${userId}`) || storageKey.startsWith(`custom_protocol_${userId}`)) {
        localStorage.removeItem(storageKey);
      }
    });
    alert("Local health history has been cleared.");
    setShowClearConfirm(false);
    onNavigate('dashboard');
  };

  return (
    <Layout activeTab="settings" onNavigate={onNavigate} onLogout={onLogout} title="App Settings">
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} onNavigate={onNavigate} />}
      
      <div className="max-w-4xl mx-auto space-y-12 pb-40 animate-in fade-in duration-700">
        
        {/* Profile Card */}
        <div className="glass-card p-12 bg-white/80 backdrop-blur-xl border-white/40 shadow-2xl flex flex-col md:flex-row items-center gap-10 rounded-[48px]">
           <div className="w-32 h-32 rounded-[48px] bg-emerald-50 border border-emerald-100 flex items-center justify-center shadow-inner">
              <Logo size={64} className="opacity-80" />
           </div>
           <div className="flex-1 text-center md:text-left">
              <h3 className="text-4xl font-display font-black text-black tracking-tighter mb-2">{userName}</h3>
              <p className="text-slate-500 font-bold text-lg mb-6">{userEmail}</p>
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                 <button onClick={() => onNavigate('profile')} className="px-8 py-3 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all">My Health Info</button>
                 <button onClick={() => setShowHelp(true)} className="px-8 py-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all">Get Help</button>
                 <button onClick={onLogout} className="px-8 py-3 bg-rose-50 text-rose-500 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-rose-100 hover:bg-rose-500 hover:text-white transition-all">Sign Out</button>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
           
           {/* Visual & Intelligence Section */}
           <section className="space-y-8">
              <h4 className="text-xl font-display font-bold text-black px-4">Experience</h4>
              <div className="glass-card p-10 space-y-8 bg-white/80 rounded-[40px] border-white/40">
                 <div className="grid grid-cols-3 gap-4">
                    {(['light', 'dark', 'sea'] as const).map(t => (
                      <button 
                        key={t}
                        onClick={() => onThemeChange(t)}
                        className={`flex flex-col items-center gap-3 p-6 rounded-[32px] border-2 transition-all ${theme === t ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-slate-50 border-transparent text-slate-400 hover:border-emerald-200'}`}
                      >
                         <span className="text-3xl">{t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '🌊'}</span>
                         <span className="text-[10px] font-black uppercase tracking-widest">{t}</span>
                      </button>
                    ))}
                 </div>
                 <div className="space-y-4 pt-6 border-t border-slate-50">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2">AI Assistant Name</p>
                    <input 
                      className="w-full p-6 bg-slate-50 rounded-[32px] font-black text-2xl outline-none focus:bg-white focus:border-emerald-200 transition-all shadow-inner text-black text-center"
                      value={buddyName}
                      onChange={e => setBuddyName(e.target.value.toUpperCase().slice(0, 12))}
                    />
                 </div>
              </div>
           </section>

           {/* Sensors & Permissions */}
           <section className="space-y-8">
              <h4 className="text-xl font-display font-bold text-black px-4">Privacy & Sensors</h4>
              <div className="glass-card p-10 space-y-8 bg-white/80 rounded-[40px] border-white/40">
                 <div className="flex items-center justify-between">
                    <div>
                       <p className="text-sm font-black text-slate-800 uppercase tracking-widest">Passive Health Sync</p>
                       <p className="text-xs text-slate-500 font-medium">Auto-sync your daily activities.</p>
                    </div>
                    <button 
                      onClick={() => setPassiveTracking(!passiveTracking)}
                      className={`w-14 h-8 rounded-full transition-all flex items-center p-1 ${passiveTracking ? 'bg-emerald-500' : 'bg-slate-200'}`}
                    >
                       <div className={`w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${passiveTracking ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </button>
                 </div>
                 <div className="h-px bg-slate-50 w-full"></div>
                 <div className="space-y-4">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Hardware Permissions</p>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="px-4 py-3 bg-emerald-50 text-emerald-700 rounded-2xl text-[9px] font-black border border-emerald-100 text-center">MIC: GRANTED</div>
                       <div className="px-4 py-3 bg-emerald-50 text-emerald-700 rounded-2xl text-[9px] font-black border border-emerald-100 text-center">CAM: GRANTED</div>
                    </div>
                 </div>
              </div>
           </section>

        </div>

        {/* Data Management */}
        <section className="space-y-8">
           <h4 className="text-xl font-display font-bold text-black px-4">Help & Data Safety</h4>
           <div className="glass-card p-12 bg-white/80 rounded-[48px] border-white/40 space-y-12 shadow-xl">
              <div className="flex flex-col md:flex-row items-center justify-between gap-10">
                 <div className="space-y-2 text-center md:text-left">
                    <h5 className="text-xl font-bold text-black">Need Assistance?</h5>
                    <p className="text-sm text-slate-500 font-medium max-w-sm">Find answers to common questions or ask {buddyName} for app guidance.</p>
                 </div>
                 <Button onClick={() => setShowHelp(true)} variant="outline" className="px-12 py-4 rounded-2xl border-emerald-200 text-emerald-700">Open Support Portal</Button>
              </div>

              <div className="h-px bg-slate-50 w-full"></div>

              <div className="flex flex-col md:flex-row items-center justify-between gap-10">
                 <div className="space-y-2 text-center md:text-left">
                    <h5 className="text-xl font-bold text-black">Clear App History</h5>
                    <p className="text-sm text-slate-500 font-medium max-w-sm">All local records will be permanently deleted. This action cannot be undone.</p>
                 </div>
                 {showClearConfirm ? (
                   <div className="flex gap-4">
                      <Button onClick={() => setShowClearConfirm(false)} variant="ghost" className="px-8 py-3 rounded-xl">Cancel</Button>
                      <Button onClick={clearAppData} variant="danger" className="px-8 py-3 rounded-xl">Delete All Logs</Button>
                   </div>
                 ) : (
                   <Button onClick={() => setShowClearConfirm(true)} variant="outline" className="px-10 py-4 rounded-2xl border-rose-100 text-rose-500 hover:bg-rose-50">Clear Data</Button>
                 )}
              </div>
           </div>
        </section>

        {/* Action Footer */}
        <div className="glass-card p-10 bg-black text-white border-none shadow-2xl flex flex-col md:flex-row items-center justify-between gap-10 rounded-[48px]">
           <div className="space-y-2 text-center md:text-left">
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-400">Save Preferences</p>
              <h4 className="text-2xl font-bold">Update System Settings</h4>
           </div>
           <Button onClick={handleSavePreferences} isLoading={isSaving} className="w-full md:w-auto px-16 py-6 bg-emerald-500 text-white rounded-[32px] text-lg font-black shadow-2xl active:scale-95 border-none">
             Apply Changes
           </Button>
        </div>
      </div>
    </Layout>
  );
};
