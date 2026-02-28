
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { MealLog, WaterLog, WorkoutLog, UserProfile } from '../types';
import { Button } from './Button';

interface TimelineEvent {
  id: string;
  type: 'meal' | 'water' | 'workout' | 'mindset' | 'lab';
  time: string;
  timestamp: number;
  label: string;
  value: string;
  details: string;
  icon: string;
  color: string;
  raw: any;
}

export const TimelineView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  const fetchData = async () => {
    setLoading(true);
    const userId = localStorage.getItem('medsage_user_id') || '';
    const [meals, water, workouts, profile] = await Promise.all([
      api.getMealsToday(userId),
      api.getWaterToday(userId),
      api.getWorkouts(userId),
      api.getProfile(userId)
    ]);

    const allEvents: TimelineEvent[] = [];

    // Map Meals - Simplified labels
    meals.forEach(m => {
      allEvents.push({
        id: m.meal_id,
        type: 'meal',
        time: m.time_logged || '12:00',
        timestamp: new Date(`2025-01-01 ${m.time_logged || '12:00'}`).getTime(),
        label: 'Meal Record',
        value: `${m.calories} kcal`,
        details: m.description,
        icon: '🥗',
        color: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
        raw: m
      });
    });

    // Map Water - Simplified labels
    water.entries.forEach((w, i) => {
      allEvents.push({
        id: `water-${i}`,
        type: 'water',
        time: w.time.split(' ')[0],
        timestamp: new Date(`2025-01-01 ${w.time}`).getTime(),
        label: 'Hydration',
        value: `${w.amount_ml}ml`,
        details: 'Daily Water Intake',
        icon: '💧',
        color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
        raw: w
      });
    });

    // Map Workouts - Simplified labels
    workouts.forEach(w => {
      allEvents.push({
        id: w.workout_id,
        type: 'workout',
        time: '12:00',
        timestamp: new Date(w.workout_date).getTime(),
        label: 'Exercise Activity',
        value: `${w.duration_minutes}m`,
        details: `${w.workout_type} // ${w.intensity.toUpperCase()} Effort`,
        icon: '🏃',
        color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
        raw: w
      });
    });

    // Map Mindset - Simplified labels
    if (profile?.mental_health_data) {
      allEvents.push({
        id: 'mindset-log',
        type: 'mindset',
        time: '08:00',
        timestamp: 1,
        label: 'Mood Entry',
        value: `Score: ${profile.mental_health_data.mood_score}/10`,
        details: 'Mental State Check-in',
        icon: '🧠',
        color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
        raw: profile.mental_health_data
      });
    }

    setEvents(allEvents.sort((a, b) => b.timestamp - a.timestamp));
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filteredEvents = useMemo(() => {
    if (filter === 'all') return events;
    return events.filter(e => e.type === filter);
  }, [events, filter]);

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-transparent">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const filters = [
    { id: 'all', label: 'All History', icon: '⚡' },
    { id: 'meal', label: 'Meals', icon: '🥗' },
    { id: 'workout', label: 'Exercise', icon: '🏃' },
    { id: 'water', label: 'Water', icon: '💧' },
    { id: 'mindset', label: 'Mood', icon: '🧠' }
  ];

  return (
    <Layout activeTab="timeline" onNavigate={onNavigate} onLogout={onLogout} title="My Activity Timeline">
      <div className="max-w-5xl mx-auto space-y-12 pb-32 reveal-content animate-in fade-in duration-700">
        
        {/* Filters HUD - Light glassmorphism */}
        <div className="flex items-center gap-4 overflow-x-auto pb-4 custom-scrollbar sticky top-24 z-50 bg-white/70 backdrop-blur-xl px-6 py-6 rounded-[40px] border border-white/40 shadow-sm">
           {filters.map(f => (
             <button 
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-8 py-3.5 rounded-full flex items-center gap-3 transition-all shrink-0 font-black text-[11px] uppercase tracking-widest border-2 ${
                  filter === f.id 
                    ? 'bg-black border-black text-white shadow-2xl scale-105' 
                    : 'bg-white border-slate-100 text-slate-400 hover:border-emerald-500/30'
                }`}
              >
                <span>{f.icon}</span>
                <span>{f.label}</span>
             </button>
           ))}
        </div>

        {/* Timeline Dynamic Architecture */}
        <div className="relative space-y-12 pl-12 md:pl-20">
           <div className="absolute left-[31px] md:left-[41px] top-6 bottom-6 w-1 bg-gradient-to-b from-emerald-400 via-blue-300 to-indigo-200 opacity-30 rounded-full"></div>
           
           {filteredEvents.map((event, idx) => (
             <div key={event.id} className="relative group animate-in slide-in-from-left-8 duration-700" style={{ animationDelay: `${idx * 80}ms` }}>
                {/* Node with Animated Pulse */}
                <div className={`absolute left-[-44px] md:left-[-62px] top-4 w-16 h-16 md:w-20 md:h-20 rounded-[28px] flex items-center justify-center text-3xl z-10 shadow-xl border-4 border-white bg-white transition-all duration-700 group-hover:scale-110 ${event.color}`}>
                   {event.icon}
                   <div className="absolute inset-0 bg-current opacity-0 group-hover:opacity-10 rounded-[28px] animate-ping"></div>
                </div>

                {/* Event Glass Card - Improved Legibility */}
                <div className="glass-card p-10 rounded-[56px] border-white/40 bg-white/80 backdrop-blur-xl hover:border-emerald-200 transition-all duration-700 group-hover:translate-x-4 shadow-xl">
                   <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                      <div className="space-y-4">
                         <div className="flex items-center gap-6">
                            <span className="text-[10px] font-black uppercase text-emerald-600 tracking-[0.5em]">{event.label}</span>
                            <div className="px-4 py-1.5 bg-slate-50 rounded-full text-[10px] font-black text-slate-400 tracking-widest border border-slate-100">{event.time}</div>
                         </div>
                         <h5 className="text-3xl font-display font-black text-black tracking-tight leading-none">{event.details}</h5>
                      </div>
                      <div className="text-right">
                         <span className="text-5xl font-display font-black text-black tracking-tighter opacity-90">{event.value}</span>
                         <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] mt-2">Activity Saved</p>
                      </div>
                   </div>

                   <div className="mt-10 pt-8 border-t border-slate-50 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-500">
                      <div className="flex items-center gap-6">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Health Record Verified</span>
                      </div>
                      <div className="flex gap-4">
                        <button className="px-8 py-3 bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all">Edit Item</button>
                      </div>
                   </div>
                </div>
             </div>
           ))}

           {!filteredEvents.length && (
             <div className="py-48 text-center glass-card rounded-[80px] border-4 border-dashed border-slate-100 bg-white/50 flex flex-col items-center justify-center space-y-12 transition-all">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-100 blur-3xl rounded-full scale-150"></div>
                  <span className="text-9xl relative z-10">📜</span>
                </div>
                <div className="space-y-4">
                   <p className="text-slate-400 font-black italic text-2xl tracking-tighter">Your timeline is empty for today.</p>
                   <p className="text-slate-500 text-lg font-medium max-w-sm mx-auto">Start logging your activities to see your progress here.</p>
                </div>
                <button onClick={() => onNavigate('dashboard')} className="px-12 py-6 bg-emerald-600 text-white rounded-[32px] font-black text-lg uppercase tracking-widest shadow-2xl hover:scale-110 active:scale-95 transition-all">Log Activity</button>
             </div>
           )}
        </div>
      </div>
    </Layout>
  );
};
