
import React, { useEffect, useState } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { UserProfile, HealthAnalytics, Medication } from '../types';
import { Onboarding } from './Onboarding';
import { Button } from './Button';

export const Dashboard: React.FC<{ onNavigate: (page: any) => void; onLogout: () => void; userName: string }> = ({ onNavigate, onLogout, userName: propUserName }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [analytics, setAnalytics] = useState<HealthAnalytics | null>(null);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [timer, setTimer] = useState(120);
  const [buddyName, setBuddyName] = useState('Luna');
  const [userName, setUserName] = useState(propUserName || 'User');
  const [gender, setGender] = useState<string>('other');
  const [dailyHabits, setDailyHabits] = useState<any[]>([]);
  const [completedHabitsToday, setCompletedHabitsToday] = useState<Set<string>>(new Set());
  const [healthInsights, setHealthInsights] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insightExpanded, setInsightExpanded] = useState(false);
  
  useEffect(() => {
    const fetchData = async () => {
      const userId = localStorage.getItem('medsage_user_id');
      const localBuddy = localStorage.getItem('medsage_buddy_name') || 'Luna';
      const localName = localStorage.getItem('medsage_user_name') || propUserName || 'User';
      const localGender = localStorage.getItem('medsage_user_gender') || 'other';
      
      console.log('Dashboard: Loading user data', { userId, localBuddy, localName, localGender });
      
      setBuddyName(localBuddy);
      setUserName(localName);
      setGender(localGender);

      if (userId) {
        if (!localStorage.getItem(`onboarding_done_${userId}`)) setShowOnboarding(true);
        const [prof, insights, medications] = await Promise.all([
          api.getProfile(userId),
          api.analyzeTrends(userId),
          api.getMedications(userId)
        ]);
        console.log('Dashboard: Profile loaded', { prof, profileGender: prof?.personal_info?.gender });
        
        // Initialize daily habits from profile
        const habits = prof?.habits || {};
        const defaultHabits = [
          { id: 'morning', label: 'Morning Routine', icon: '🌅', items: habits.morning_routine || [] },
          { id: 'exercise', label: 'Exercise', icon: '🏃', items: habits.stress_management || [] },
          { id: 'water', label: 'Drink Water', icon: '💧', items: [] },
          { id: 'evening', label: 'Evening Routine', icon: '🌙', items: habits.evening_routine || [] }
        ];
        setDailyHabits(defaultHabits);
        
        // Load completed habits from localStorage for today
        const todayKey = new Date().toISOString().split('T')[0];
        const savedCompleted = localStorage.getItem(`habits_completed_${userId}_${todayKey}`);
        if (savedCompleted) {
          setCompletedHabitsToday(new Set(JSON.parse(savedCompleted)));
        }
        
        // Load health insights asynchronously
        setLoadingInsights(true);
        try {
          const insightsText = await api.getHealthInsights(userId);
          setHealthInsights(insightsText);
        } catch (err) {
          console.error('Error loading insights:', err);
          setHealthInsights('Check back soon for personalized health insights!');
        }
        setLoadingInsights(false);
        if (prof) {
          setProfile(prof);
          // Update gender from profile to ensure it's always in sync
          if (prof.personal_info?.gender) {
            console.log('Dashboard: Updating gender to', prof.personal_info.gender);
            setGender(prof.personal_info.gender);
            localStorage.setItem('medsage_user_gender', prof.personal_info.gender);
          }
        }
        setAnalytics(insights);
        setMeds(medications);
      }
      setLoading(false);
    };
    fetchData();
  }, [propUserName]);

  useEffect(() => {
    let interval: any;
    if (isResetting && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0) {
      setIsResetting(false);
      setTimer(120);
    }
    return () => clearInterval(interval);
  }, [isResetting, timer]);

  const checkHabit = (habitId: string) => {
    const userId = localStorage.getItem('medsage_user_id');
    if (!userId) return;
    
    const todayKey = new Date().toISOString().split('T')[0];
    const storageKey = `habits_completed_${userId}_${todayKey}`;
    
    const newCompleted = new Set(completedHabitsToday);
    if (newCompleted.has(habitId)) {
      newCompleted.delete(habitId);
    } else {
      newCompleted.add(habitId);
    }
    
    setCompletedHabitsToday(newCompleted);
    localStorage.setItem(storageKey, JSON.stringify(Array.from(newCompleted)));
  };

  const parseHealthInsights = (text: string) => {
    if (!text) return { great: [], improve: [], focus: [] };
    
    const lines = text.split('\n').filter(l => l.trim());
    const great: Array<{icon: string; text: string}> = [];
    const improve: Array<{icon: string; text: string}> = [];
    const focus: Array<{icon: string; text: string}> = [];

    lines.forEach(line => {
      let cleaned = line.replace(/^[-•*]\s*/g, '').trim();
      cleaned = cleaned.replace(/[*]/g, '').trim();
      if (!cleaned || cleaned.length < 3) return;
      
      const lowerText = cleaned.toLowerCase();
      if (lowerText.includes('great') || lowerText.includes('excellent') || lowerText.includes('good') || lowerText.includes('well') || lowerText.includes('doing') || lowerText.includes('amazing')) {
        great.push({ icon: '✨', text: cleaned });
      } else if (lowerText.includes('need') || lowerText.includes('improve') || lowerText.includes('more') || lowerText.includes('less') || lowerText.includes('increase') || lowerText.includes('reduce')) {
        improve.push({ icon: '⚡', text: cleaned });
      } else if (cleaned.length > 0) {
        focus.push({ icon: '🎯', text: cleaned });
      }
    });

    return { great, improve, focus };
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-white"><div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <Layout activeTab="dashboard" onNavigate={onNavigate} onLogout={onLogout} title="My Home">
      {showOnboarding && <Onboarding onComplete={() => {
        const userId = localStorage.getItem('medsage_user_id');
        const finalBuddy = localStorage.getItem('medsage_buddy_name') || 'Luna';
        setBuddyName(finalBuddy);
        if (userId) localStorage.setItem(`onboarding_done_${userId}`, 'true');
        setShowOnboarding(false);
      }} />}

      {isResetting && (
        <div className="fixed inset-0 z-[1000] timer-screen flex flex-col items-center justify-center text-black p-10 animate-in fade-in duration-1000">
           <div className="text-center space-y-12 max-w-lg">
              <h2 className="text-4xl font-display font-black tracking-tight text-emerald-700">Time to Relax</h2>
              <div className="w-64 h-64 rounded-full border-8 border-emerald-100 bg-white flex items-center justify-center text-7xl font-display font-black shadow-2xl floating-glow">
                {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
              </div>
              <p className="text-xl text-slate-500 font-medium">Take a deep breath. Enjoy the quiet for a moment.</p>
              <button onClick={() => setIsResetting(false)} className="px-8 py-3 bg-red-50 text-red-600 rounded-full font-black text-xs uppercase tracking-widest hover:bg-red-100 transition-all">Stop Early</button>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-24 animate-in fade-in duration-1000">
        
        <div className="lg:col-span-8 space-y-10">
          <div className="space-y-2">
            <h1 className="text-4xl font-display font-black text-black tracking-tighter">Hi, {userName.split(' ')[0]}!</h1>
            <p className="text-xl text-emerald-600 font-semibold">{analytics?.futurePredictions.predictionText}</p>
          </div>

          <div className="glass-card p-10 rounded-[40px] bg-sky-50 border-sky-100 flex flex-col md:flex-row items-center gap-10">
             <div className="relative w-40 h-40">
                <svg className="w-full h-full -rotate-90">
                   <circle cx="80" cy="80" r="70" stroke="rgba(14, 165, 233, 0.1)" strokeWidth="12" fill="transparent" />
                   <circle cx="80" cy="80" r="70" stroke="#0ea5e9" strokeWidth="12" fill="transparent" strokeDasharray={440} strokeDashoffset={440 - (440 * (analytics?.healthScore || 0)) / 100} strokeLinecap="round" className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                   <span className="text-4xl font-display font-black text-sky-700">{analytics?.healthScore || 0}</span>
                   <span className="text-[9px] font-black uppercase text-sky-400 tracking-widest">Score</span>
                </div>
             </div>
             <div className="flex-1 space-y-4 text-center md:text-left">
                <h3 className="text-2xl font-bold text-black">Your Health Score</h3>
                <p className="text-slate-600 font-medium italic">"{analytics?.summary}"</p>
                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                  <button onClick={() => onNavigate('protocol')} className="py-3 px-8 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-lg hover:bg-emerald-700 transition-all">My Daily Plan</button>
                  <button onClick={() => setIsResetting(true)} className="py-3 px-8 rounded-2xl bg-sky-600 text-white text-xs font-bold shadow-lg hover:bg-sky-700 transition-all">2-Min Break</button>
                </div>
             </div>
          </div>

          {/* Daily Habits Section */}
          <div className="glass-card p-8 rounded-[40px] bg-white border-slate-100 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-black uppercase tracking-wider text-black">Daily Habits</h3>
              <span className="text-sm font-bold text-emerald-600">{completedHabitsToday.size}/{dailyHabits.length} done</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {dailyHabits.map(habit => (
                <div key={habit.id} onClick={() => checkHabit(habit.id)} className={`p-4 rounded-2xl cursor-pointer border-2 transition-all ${completedHabitsToday.has(habit.id) ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-100'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{habit.icon}</span>
                    {completedHabitsToday.has(habit.id) && <span className="text-emerald-600 font-bold">✓</span>}
                  </div>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-600">{habit.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
             <ActionTile icon="🥗" label="Meals" desc="What did you eat?" color="bg-emerald-50" iconColor="text-emerald-600" onClick={() => onNavigate('meals')} />
             <ActionTile icon="🏃" label="Exercise" desc="Log your activity" color="bg-sky-50" iconColor="text-sky-600" onClick={() => onNavigate('workouts')} />
             <ActionTile icon="🧠" label="Mood" desc="How do you feel?" color="bg-indigo-50" iconColor="text-indigo-600" onClick={() => onNavigate('mindset')} />
             <ActionTile icon="💬" label={`Chat with ${buddyName}`} desc="Ask any question" color="bg-teal-50" iconColor="text-teal-600" onClick={() => onNavigate('chat')} />
             {gender === 'female' && <ActionTile icon="💉" label="Cycle Protocol" desc="Track & insights" color="bg-rose-50" iconColor="text-rose-600" onClick={() => onNavigate('womens_health')} highlight={true} />}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
           <div className="glass-card p-8 rounded-[40px] border-emerald-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-black uppercase tracking-widest text-emerald-700">Daily Medicines</h4>
                <button onClick={() => onNavigate('meds')} className="text-[10px] font-bold text-sky-600 hover:underline">Edit List</button>
              </div>
              <div className="space-y-4">
                 {meds.length > 0 ? meds.map(m => (
                   <div key={m.medication_id} className="flex items-center justify-between p-4 bg-emerald-50/30 rounded-2xl border border-emerald-50 group hover:border-emerald-200 transition-all">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">💊</span>
                        <div>
                          <p className="font-bold text-sm text-black">{m.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold">{m.dosage}</p>
                        </div>
                      </div>
                      <button className="w-8 h-8 rounded-full border border-emerald-200 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all text-emerald-600">✓</button>
                   </div>
                 )) : (
                   <div className="text-center py-6 px-4">
                     <p className="text-xs text-slate-400 italic">No medicines listed.</p>
                     <button onClick={() => onNavigate('meds')} className="mt-2 text-xs font-bold text-sky-600">Add some now</button>
                   </div>
                 )}
              </div>
           </div>

           <div className="glass-card p-0 rounded-[40px] bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border border-indigo-100 overflow-hidden shadow-md hover:shadow-lg transition-shadow">
              {/* Header */}
              <div className="p-8 pb-6 border-b border-indigo-100/50 bg-gradient-to-r from-indigo-100/30 to-purple-100/30">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-xl flex-shrink-0 shadow-sm">💡</div>
                    <div className="flex-1">
                      <h4 className="text-sm font-black uppercase tracking-widest text-indigo-700 mb-1">Your Health Today</h4>
                      <p className="text-xs text-slate-500 font-medium">Quick check-in with personalized suggestions</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setLoadingInsights(true);
                      const userId = localStorage.getItem('medsage_user_id') || '';
                      api.getHealthInsights(userId).then(text => { 
                        setHealthInsights(text); 
                        setLoadingInsights(false); 
                      });
                    }}
                    className="flex-shrink-0 w-10 h-10 rounded-full bg-white hover:bg-indigo-100 text-indigo-600 flex items-center justify-center transition-all text-lg shadow-sm hover:shadow-md"
                    title="Refresh insights"
                  >🔄</button>
                </div>
              </div>

              {/* Content */}
              <div className="px-8 py-7">
                {loadingInsights ? (
                  <div className="flex flex-col items-center justify-center h-32 gap-3">
                    <div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <p className="text-xs text-indigo-600 font-semibold">Analyzing your health...</p>
                  </div>
                ) : healthInsights ? (() => {
                  const insights = parseHealthInsights(healthInsights);
                  const hasGreat = insights.great.length > 0;
                  const hasImprove = insights.improve.length > 0;
                  const hasFocus = insights.focus.length > 0;

                  return (
                    <div className="space-y-5 max-h-[320px] overflow-y-auto scrollbar-hide pr-1">
                      {/* What You're Doing Great */}
                      {hasGreat && (
                        <div className="space-y-3 animate-fade-in">
                          <div className="flex items-center gap-2 px-3">
                            <span className="text-xl">✨</span>
                            <h5 className="text-xs font-black uppercase tracking-wider text-emerald-700">What You're Doing Great</h5>
                            <span className="ml-auto text-[10px] font-bold text-emerald-600 bg-emerald-100/80 px-2.5 py-1 rounded-full">{insights.great.length}</span>
                          </div>
                          {insights.great.map((item, idx) => (
                            <div key={`great-${idx}`} className="flex gap-3 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/40 rounded-2xl hover:border-emerald-300 hover:shadow-md hover:bg-gradient-to-r hover:from-emerald-100 hover:to-teal-100 transition-all duration-300 transform hover:scale-[1.02]">
                              <span className="text-xl flex-shrink-0 mt-0.5">👍</span>
                              <p className="text-sm leading-relaxed text-emerald-900 font-medium">{item.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Things to Improve */}
                      {hasImprove && (
                        <div className="space-y-3 animate-fade-in">
                          <div className="flex items-center gap-2 px-3">
                            <span className="text-xl">⚡</span>
                            <h5 className="text-xs font-black uppercase tracking-wider text-amber-700">Let's Improve</h5>
                            <span className="ml-auto text-[10px] font-bold text-amber-600 bg-amber-100/80 px-2.5 py-1 rounded-full">{insights.improve.length}</span>
                          </div>
                          {insights.improve.map((item, idx) => (
                            <div key={`improve-${idx}`} className="flex gap-3 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/40 rounded-2xl hover:border-amber-300 hover:shadow-md hover:bg-gradient-to-r hover:from-amber-100 hover:to-orange-100 transition-all duration-300 transform hover:scale-[1.02]">
                              <span className="text-xl flex-shrink-0 mt-0.5">💪</span>
                              <p className="text-sm leading-relaxed text-amber-900 font-medium">{item.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Today's Focus */}
                      {hasFocus && (
                        <div className="space-y-3 animate-fade-in">
                          <div className="flex items-center gap-2 px-3">
                            <span className="text-xl">🎯</span>
                            <h5 className="text-xs font-black uppercase tracking-wider text-indigo-700">Today's Focus</h5>
                            <span className="ml-auto text-[10px] font-bold text-indigo-600 bg-indigo-100/80 px-2.5 py-1 rounded-full">{insights.focus.length}</span>
                          </div>
                          {insights.focus.map((item, idx) => (
                            <div key={`focus-${idx}`} className="flex gap-3 p-4 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200/40 rounded-2xl hover:border-indigo-300 hover:shadow-md hover:bg-gradient-to-r hover:from-indigo-100 hover:to-blue-100 transition-all duration-300 transform hover:scale-[1.02]">
                              <span className="text-xl flex-shrink-0 mt-0.5">🔍</span>
                              <p className="text-sm leading-relaxed text-indigo-900 font-medium">{item.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {!hasGreat && !hasImprove && !hasFocus && (
                        <div className="text-center py-6 space-y-2">
                          <p className="text-sm text-slate-600 font-medium">No insights yet</p>
                          <p className="text-xs text-slate-400">Keep tracking your health to unlock personalized insights</p>
                        </div>
                      )}
                    </div>
                  );
                })() : (
                  <div className="text-center py-8 space-y-3">
                    <p className="text-sm text-slate-500 font-medium">No insights available</p>
                    <p className="text-xs text-slate-400">Log more health data to get personalized insights</p>
                  </div>
                )}
              </div>

              {/* Footer with action */}
              <div className="px-8 py-4 bg-gradient-to-r from-indigo-100/20 to-purple-100/20 border-t border-indigo-100/30 flex items-center justify-between">
                <div className="flex gap-2 items-center">
                  <span className="inline-block w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                  <p className="text-[10px] font-semibold text-indigo-600">Real-time analysis</p>
                </div>
                <button 
                  onClick={() => onNavigate('chat')}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 underline hover:no-underline transition-all"
                >
                  Ask {buddyName} →
                </button>
              </div>
           </div>
        </div>

      </div>
    </Layout>
  );
};

const ActionTile = ({ icon, label, desc, onClick, color, iconColor, highlight }: any) => (
  <button onClick={onClick} className={`p-8 rounded-[36px] flex flex-col items-start gap-4 hover:translate-y-[-4px] active:scale-95 transition-all text-left group ${highlight ? 'bg-gradient-to-br from-rose-50 to-pink-100 border border-rose-200 hover:border-rose-400 shadow-md hover:shadow-lg' : 'bg-white border border-slate-100 hover:border-emerald-200 shadow-sm'}`}>
    <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform ${iconColor}`}>{icon}</div>
    <div>
      <p className="font-black text-sm uppercase tracking-wide text-black">{label}</p>
      <p className="text-[10px] text-slate-500 font-bold">{desc}</p>
    </div>
  </button>
);
