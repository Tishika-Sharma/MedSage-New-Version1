
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { UserProfile, CycleEntry } from '../types';
import { Button } from './Button';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export const WomensHealthView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [insight, setInsight] = useState<string>('Analyzing biological patterns...');
  const [loading, setLoading] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPhaseGuide, setShowPhaseGuide] = useState(false);
  const [showPregnancyMode, setShowPregnancyMode] = useState(false);
  const [viewMode, setViewMode] = useState<'wheel' | 'calendar' | 'hormones' | 'predictions' | 'recommendations' | 'analytics' | 'fertility'>('wheel');
  
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const [tempSettings, setTempSettings] = useState({
    cycle_length: 28,
    period_length: 5,
    last_cycle_start: new Date().toISOString().split('T')[0]
  });

  const [newEntry, setNewEntry] = useState<CycleEntry & { mucus?: string; period_pain?: number }>({
    date: new Date().toISOString().split('T')[0],
    flow: 'none',
    symptoms: [],
    mood: 'Neutral',
    intercourse: false,
    notes: '',
    mucus: 'none',
    energy_level: 5,
    sleep_hours: 8,
    sexual_desire: 'medium',
    exercise_intensity: 'light',
    stress_level: 'medium',
    period_pain: 0
  });

  const symptomsList = [
    { id: 'cramps', label: 'Cramps', icon: '⚡' },
    { id: 'bloating', label: 'Bloating', icon: '🎈' },
    { id: 'headache', label: 'Headache', icon: '🧠' },
    { id: 'skin', label: 'Acne/Skin', icon: '✨' },
    { id: 'tender_breasts', label: 'Tender Breasts', icon: '💓' },
    { id: 'fatigue', label: 'Fatigue', icon: '🥱' },
    { id: 'cravings', label: 'Cravings', icon: '🍫' },
    { id: 'insomnia', label: 'Insomnia', icon: '🦉' },
    { id: 'backache', label: 'Backache', icon: '🦴' },
    { id: 'nausea', label: 'Nausea', icon: '🤢' }
  ];

  const moodsList = [
    { id: 'Happy', emoji: '😊' },
    { id: 'Sensitive', emoji: '🥺' },
    { id: 'Angry', emoji: '😤' },
    { id: 'Sad', emoji: '😔' },
    { id: 'Energetic', emoji: '💃' },
    { id: 'Reflective', emoji: '🕯️' },
    { id: 'Irritable', emoji: '🌋' },
    { id: 'Anxious', emoji: '😰' }
  ];

  const mucusTypes = [
    { id: 'none', label: 'Dry', icon: '⚪' },
    { id: 'creamy', label: 'Creamy', icon: '☁️' },
    { id: 'watery', label: 'Watery', icon: '💧' },
    { id: 'eggwhite', label: 'Eggwhite', icon: '🥚' }
  ];

  const phaseRecommendations = {
    'Menstrual': {
      workouts: ['Yoga', 'Walking', 'Gentle Stretching', 'Meditation'],
      nutrition: ['Iron-rich foods', 'Dark leafy greens', 'Red meat', 'Legumes'],
      focus: 'Rest & Recovery',
      tips: [
        'Prioritize rest and grounding activities',
        'Increase iron intake to replenish what\'s lost',
        'Gentle movement like yoga or walking',
        'Stay hydrated and honor your need for solitude'
      ]
    },
    'Follicular': {
      workouts: ['HIIT', 'Running', 'Dance', 'CrossFit', 'High-Intensity Training'],
      nutrition: ['Fresh vegetables', 'Whole grains', 'Lean proteins', 'Energizing fruits'],
      focus: 'Energy & Action',
      tips: [
        'Energy levels are naturally higher - take advantage!',
        'This is your peak time for challenging workouts',
        'Eat lighter, more energizing foods',
        'Start new projects or goals'
      ]
    },
    'Ovulation': {
      workouts: ['HIIT', 'Strength Training', 'Competitive Sports', 'High-Energy Classes'],
      nutrition: ['Antioxidant-rich foods', 'Berries', 'Leafy greens', 'Healthy fats'],
      focus: 'Confidence & Communication',
      tips: [
        'You\'re at your strongest - peak performance window',
        'Natural confidence boost for presentations or difficult conversations',
        'High calorie burn and hormone-driven sociability',
        'Optimal fertility window - if trying to conceive'
      ]
    },
    'Luteal': {
      workouts: ['Strength Training', 'Yoga', 'Pilates', 'Swimming', 'Cycling'],
      nutrition: ['Complex carbs', 'Magnesium-rich foods', 'Dark chocolate', 'Nuts & seeds'],
      focus: 'Introspection & Self-Care',
      tips: [
        'Your metabolism increases - eat more protein',
        'Strength training pairs well with higher calories',
        'Honor your need for reflection and rest days',
        'Nutrient-dense foods support hormone stability'
      ]
    }
  };

  const fetchAll = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const prof = await api.getProfile(userId);
    setProfile(prof);
    if (prof?.womens_health_data) {
      setTempSettings({
        cycle_length: prof.womens_health_data.cycle_length,
        period_length: prof.womens_health_data.period_length,
        last_cycle_start: prof.womens_health_data.last_cycle_start
      });
    }
    setLoading(false);
    
    setIsThinking(true);
    const i = await api.getWomensHealthInsight(userId);
    setInsight(i);
    setIsThinking(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const cycleInfo = useMemo(() => {
    if (!profile?.womens_health_data) return null;
    const { last_cycle_start, cycle_length, period_length } = profile.womens_health_data;
    const startDate = new Date(last_cycle_start);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);

    const msPerDay = 86400000;
    const daysSinceStart = Math.floor((today.getTime() - startDate.getTime()) / msPerDay);
    const currentDayOfCycle = (daysSinceStart % cycle_length) + 1;
    
    let phase = 'Follicular';
    let phaseColor = 'text-blue-500';
    let phaseStroke = '#3b82f6';
    let description = 'Energy and confidence rising.';
    let pregnantChance = 'Low';
    let hormoneState = 'Estrogen Rising';
    let metabolicFocus = 'Insulin Sensitivity';

    if (currentDayOfCycle <= period_length) {
      phase = 'Menstrual';
      phaseColor = 'text-rose-500';
      phaseStroke = '#f43f5e';
      description = 'Listen to your body. Rest is key.';
      pregnantChance = 'Very Low';
      hormoneState = 'Low Estrogen';
      metabolicFocus = 'Inflammation Control';
    } else if (currentDayOfCycle >= 13 && currentDayOfCycle <= 15) {
      phase = 'Ovulation';
      phaseColor = 'text-emerald-500';
      phaseStroke = '#10b981';
      description = 'Peak energy and high fertility window.';
      pregnantChance = 'High';
      hormoneState = 'LH Peak';
      metabolicFocus = 'Peak Power Output';
    } else if (currentDayOfCycle > 15) {
      phase = 'Luteal';
      phaseColor = 'text-amber-600';
      phaseStroke = '#d97706';
      description = 'Focus on self-care and nutrient-dense foods.';
      pregnantChance = 'Medium';
      hormoneState = 'Progesterone Rising';
      metabolicFocus = 'Fat Oxidation';
    }

    const nextPeriodIn = cycle_length - (currentDayOfCycle % cycle_length === 0 ? cycle_length : currentDayOfCycle % cycle_length) + 1;
    const isPeriodUpcoming = nextPeriodIn <= 3;
    
    // Calculate predicted date for next period
    const nextPeriodDate = new Date(today);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + nextPeriodIn - 1);

    // Calculate ovulation date (Day 14 of cycle)
    const daysUntilOvulation = 14 - currentDayOfCycle;
    const ovulationDate = new Date(today);
    ovulationDate.setDate(ovulationDate.getDate() + daysUntilOvulation);

    // Calculate fertile window (Days 11-16)
    const fertileWindowStartDate = new Date(today);
    fertileWindowStartDate.setDate(fertileWindowStartDate.getDate() + (11 - currentDayOfCycle));
    
    const fertileWindowEndDate = new Date(today);
    fertileWindowEndDate.setDate(fertileWindowEndDate.getDate() + (16 - currentDayOfCycle));

    return { 
      currentDayOfCycle, 
      phase, 
      phaseColor, 
      phaseStroke,
      description, 
      nextPeriodIn, 
      nextPeriodDate,
      ovulationDate,
      fertileWindowStartDate,
      fertileWindowEndDate,
      pregnantChance,
      hormoneState,
      metabolicFocus,
      isPeriodUpcoming,
      cycleProgress: (currentDayOfCycle / cycle_length) * 100,
      cycle_length,
      period_length
    };
  }, [profile?.womens_health_data]);

  const hormoneData = useMemo(() => {
    if (!cycleInfo) return [];
    const points = [];
    const len = cycleInfo.cycle_length;
    for (let i = 1; i <= len; i++) {
      const estrogen = i <= 14 
        ? Math.pow(Math.sin((i / 14) * Math.PI / 2), 2) * 80 + 10 
        : Math.pow(Math.sin(((i - 14) / (len - 14)) * Math.PI + Math.PI/2), 2) * 40 + 20;
      const progesterone = i <= 14 
        ? 5 
        : Math.sin(((i - 14) / (len - 14)) * Math.PI) * 70 + 5;
      points.push({ day: i, estrogen, progesterone });
    }
    return points;
  }, [cycleInfo]);

  // ===== ENHANCED ANALYTICS =====
  
  const fertilityData = useMemo(() => {
    if (!cycleInfo) return [];
    const points = [];
    const len = cycleInfo.cycle_length;
    for (let i = 1; i <= len; i++) {
      let probability = 0;
      // Peak fertility days around ovulation (days 11-16)
      if (i >= 11 && i <= 16) {
        const distFromOvulation = Math.abs(i - 14);
        probability = 100 - (distFromOvulation * 15);
      } else if (i >= 9 && i <= 18) {
        const distFromOvulation = Math.abs(i - 14);
        probability = Math.max(10, 50 - (distFromOvulation * 8));
      } else {
        probability = Math.max(1, 20 - Math.abs(i - 14) * 1.5);
      }
      
      let riskLevel = 'Very Low';
      if (probability > 70) riskLevel = 'Very High';
      else if (probability > 50) riskLevel = 'High';
      else if (probability > 25) riskLevel = 'Medium';
      else if (probability > 10) riskLevel = 'Low';
      
      points.push({ 
        day: i, 
        fertility: Math.max(1, Math.min(100, probability)),
        riskLevel
      });
    }
    return points;
  }, [cycleInfo]);

  const wellnessScore = useMemo(() => {
    if (!profile?.womens_health_data?.history) return 50;
    const recentEntries = profile.womens_health_data.history.slice(-14);
    if (recentEntries.length === 0) return 50;
    
    let score = 50;
    let count = 0;
    
    recentEntries.forEach(entry => {
      // Sleep quality
      if (entry.sleep_hours >= 7 && entry.sleep_hours <= 9) score += 5;
      else if (entry.sleep_hours >= 6 && entry.sleep_hours <= 10) score += 2;
      
      // Energy levels
      if (entry.energy_level >= 6) score += 3;
      else if (entry.energy_level >= 4) score += 1;
      
      // Exercise
      if (entry.exercise_intensity === 'moderate' || entry.exercise_intensity === 'high') score += 4;
      else if (entry.exercise_intensity === 'light') score += 2;
      
      // Stress
      if (entry.stress_level === 'low') score += 5;
      else if (entry.stress_level === 'medium') score += 2;
      
      // Symptoms
      score -= entry.symptoms.length * 2;
      
      count++;
    });
    
    return Math.min(100, Math.max(20, Math.round(score / count)));
  }, [profile?.womens_health_data?.history]);

  const healthAlerts = useMemo(() => {
    const alerts = [];
    if (!profile?.womens_health_data?.history) return alerts;
    
    const recentEntries = profile.womens_health_data.history.slice(-7);
    
    // High symptom frequency
    const symptomCounts = {};
    recentEntries.forEach(entry => {
      entry.symptoms.forEach(s => {
        symptomCounts[s] = (symptomCounts[s] || 0) + 1;
      });
    });
    
    Object.entries(symptomCounts).forEach(([symptom, count]: [string, any]) => {
      if (count >= 5) {
        alerts.push({
          type: 'symptom',
          icon: '⚠️',
          message: `${symptom} reported ${count} times in the last week`,
          severity: 'medium'
        });
      }
    });
    
    // Low sleep pattern
    const avgSleep = recentEntries.reduce((sum, e) => sum + (e.sleep_hours || 0), 0) / Math.max(1, recentEntries.length);
    if (avgSleep < 6) {
      alerts.push({
        type: 'sleep',
        icon: '😴',
        message: `Average sleep is ${avgSleep.toFixed(1)} hours - aim for 7-9 hours`,
        severity: 'high'
      });
    }
    
    // High stress pattern
    const highStressCount = recentEntries.filter(e => e.stress_level === 'high').length;
    if (highStressCount >= 4) {
      alerts.push({
        type: 'stress',
        icon: '😰',
        message: `Elevated stress detected ${highStressCount} days this week - practice self-care`,
        severity: 'medium'
      });
    }
    
    return alerts;
  }, [profile?.womens_health_data?.history]);

  const symptomPatterns = useMemo(() => {
    if (!profile?.womens_health_data?.history) return {};
    
    const patterns = {};
    profile.womens_health_data.history.forEach(entry => {
      const startDate = new Date(profile.womens_health_data!.last_cycle_start);
      const entryDate = new Date(entry.date);
      const diff = Math.floor((entryDate.getTime() - startDate.getTime()) / 86400000);
      const day = (diff % (profile.womens_health_data?.cycle_length || 28)) + 1;
      
      entry.symptoms.forEach(symptom => {
        if (!patterns[symptom]) patterns[symptom] = [];
        patterns[symptom].push(day);
      });
    });
    
    return patterns;
  }, [profile?.womens_health_data]);

  const handleUpdateSettings = async () => {
    if (!profile) return;
    const userId = localStorage.getItem('medsage_user_id') || '';
    const updatedProfile = {
      ...profile,
      womens_health_data: { 
        ...profile.womens_health_data!,
        ...tempSettings
      }
    };
    await api.saveProfile(userId, updatedProfile);
    setShowSettings(false);
    fetchAll();
  };

  const handleLog = async () => {
    if (!profile) return;
    const userId = localStorage.getItem('medsage_user_id') || '';
    
    let finalLastCycleStart = profile.womens_health_data?.last_cycle_start || new Date().toISOString().split('T')[0];
    // Update last_cycle_start if user logs period start (medium or heavy flow) on a new cycle
    if (newEntry.flow === 'medium' || newEntry.flow === 'heavy') {
       const lastStart = new Date(finalLastCycleStart);
       const entryDate = new Date(newEntry.date);
       const diff = (entryDate.getTime() - lastStart.getTime()) / 86400000;
       // Update if it's been more than 20 days since last cycle start (new cycle detected)
       if (diff > 20) {
         finalLastCycleStart = newEntry.date;
         console.log('Period logged: Updating last_cycle_start to', newEntry.date);
       }
    }

    const updatedHistory = [...(profile.womens_health_data?.history || []), newEntry];
    const updatedProfile = {
      ...profile,
      womens_health_data: { 
        ...(profile.womens_health_data || { last_cycle_start: finalLastCycleStart, cycle_length: 28, period_length: 5 }), 
        last_cycle_start: finalLastCycleStart,
        history: updatedHistory 
      }
    };
    await api.saveProfile(userId, updatedProfile);
    setNewEntry({ date: new Date().toISOString().split('T')[0], flow: 'none', symptoms: [], mood: 'Neutral', intercourse: false, notes: '', mucus: 'none' });
    setShowLogModal(false);
    fetchAll();
  };

  const logPeriodStartToday = () => {
    setNewEntry(prev => ({ ...prev, flow: 'medium', date: new Date().toISOString().split('T')[0] }));
    setShowLogModal(true);
  };

  const toggleSymptom = (id: string) => {
    setNewEntry(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(id) ? prev.symptoms.filter(s => s !== id) : [...prev.symptoms, id]
    }));
  };

  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-white">
      <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <Layout activeTab="womens_health" onNavigate={onNavigate} onLogout={onLogout} title="Cycle Protocol">
      <div className="max-w-7xl mx-auto space-y-0 pb-32 animate-in fade-in duration-500">
        
        {/* TOP NAVIGATION BAR - Enhanced with better styling */}
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-rose-100/50 shadow-sm">
          <div className="px-6 py-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-3xl font-black text-slate-900 tracking-tighter mb-2">Cycle Insights & Protocols</h1>
                <p className="text-sm font-bold text-slate-500 flex items-center gap-2">
                  {cycleInfo && (
                    <>
                      <span className="inline-block w-2.5 h-2.5 rounded-full" style={{backgroundColor: cycleInfo.phaseStroke}}></span>
                      {cycleInfo.phase} Phase • Day {cycleInfo.currentDayOfCycle} of {cycleInfo.cycle_length}
                    </>
                  )}
                </p>
              </div>
              
              <div className="flex gap-3 flex-wrap md:flex-nowrap">
                <button 
                  onClick={logPeriodStartToday} 
                  className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-200 hover:scale-105 active:scale-95 transition-all"
                >
                  📍 Log Period Start
                </button>
                <button 
                  onClick={() => setShowLogModal(true)} 
                  className="px-6 py-3 bg-white text-rose-500 border-2 border-rose-100 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all"
                >
                  📝 Daily Log
                </button>
                <button onClick={() => setShowPhaseGuide(!showPhaseGuide)} className="p-3 bg-rose-50 text-rose-500 border-2 border-rose-100 rounded-full hover:bg-rose-100 transition-all" title="Phase Guide">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </button>
                <button onClick={() => setShowSettings(true)} className="p-3 bg-slate-100 text-slate-600 border-2 border-slate-200 rounded-full hover:bg-slate-200 hover:text-slate-700 transition-all" title="Settings">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
                </button>
              </div>
            </div>

            {/* View Mode Pills - Horizontal Scrollable */}
            <div className="flex gap-2 mt-6 overflow-x-auto pb-2 no-scrollbar">
              {(['wheel', 'predictions', 'recommendations', 'calendar', 'hormones', 'fertility', 'analytics'] as const).map(mode => (
                <button 
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all flex-shrink-0 border-2 ${
                    viewMode === mode 
                      ? mode === 'wheel' ? 'bg-rose-500 text-white border-rose-600 shadow-lg' :
                        mode === 'predictions' ? 'bg-sky-500 text-white border-sky-600 shadow-lg' :
                        mode === 'recommendations' ? 'bg-emerald-500 text-white border-emerald-600 shadow-lg' :
                        mode === 'calendar' ? 'bg-amber-500 text-white border-amber-600 shadow-lg' :
                        'bg-slate-800 text-white border-slate-900 shadow-lg'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300' 
                  }`}
                >
                  {mode === 'wheel' && '🔄 Cycle'} 
                  {mode === 'predictions' && '🔮 Predictions'} 
                  {mode === 'recommendations' && '💡 Daily Tips'}
                  {mode === 'calendar' && '📅 Calendar'} 
                  {mode === 'hormones' && '🧬 Hormones'}
                  {mode === 'fertility' && '🩺 Fertility'}
                  {mode === 'analytics' && '📊 Analytics'}
                </button>
              ))}
           </div>
          </div>
        </div>

        <div className="px-6 pt-10">
        {viewMode === 'wheel' && (
          <div className="space-y-10">
             {/* Dynamic Protocol Window - Moved to Top */}
             <div className={`glass-card p-0 border-none shadow-2xl relative overflow-hidden rounded-[48px] bg-gradient-to-br ${
               cycleInfo?.phase === 'Menstrual' ? 'from-rose-50 via-rose-100 to-white' :
               cycleInfo?.phase === 'Follicular' ? 'from-blue-50 via-blue-100 to-white' :
               cycleInfo?.phase === 'Ovulation' ? 'from-emerald-50 via-emerald-100 to-white' :
               'from-amber-50 via-amber-100 to-white'
             }`}>
                {/* Animated Background Orb */}
                <div className={`absolute top-0 right-0 w-80 h-80 ${
                 cycleInfo?.phase === 'Menstrual' ? 'bg-rose-300/15' :
                 cycleInfo?.phase === 'Follicular' ? 'bg-blue-300/15' :
                 cycleInfo?.phase === 'Ovulation' ? 'bg-emerald-300/15' :
                 'bg-amber-300/15'
                } rounded-full blur-3xl -mr-32 -mt-32 animate-pulse`}></div>

                {/* Header Section - Enhanced with Phase Icon */}
                <div className="relative z-10 p-8 border-b-2 border-slate-200/50 bg-white/60 backdrop-blur-sm">
                   <div className="flex items-start gap-4">
                     <div className={`w-20 h-20 rounded-[28px] flex items-center justify-center text-5xl shadow-lg flex-shrink-0 ${
                       cycleInfo?.phase === 'Menstrual' ? 'bg-rose-200/60 border-2 border-rose-400' :
                       cycleInfo?.phase === 'Follicular' ? 'bg-blue-200/60 border-2 border-blue-400' :
                       cycleInfo?.phase === 'Ovulation' ? 'bg-emerald-200/60 border-2 border-emerald-400' :
                       'bg-amber-200/60 border-2 border-amber-400'
                     }`}>
                       {cycleInfo?.phase === 'Menstrual' ? '🩸' : cycleInfo?.phase === 'Follicular' ? '🌱' : cycleInfo?.phase === 'Ovulation' ? '💫' : '🌙'}
                     </div>
                     <div className="flex-1 pt-2">
                       <p className="text-xs font-black uppercase text-slate-600 tracking-[0.4em] mb-2">📊 Dynamic Protocol Window</p>
                       <h4 className="text-3xl font-black text-slate-900 mb-2">{cycleInfo?.phase} Phase</h4>
                       <p className="text-sm text-slate-600 font-bold">Day {cycleInfo?.currentDayOfCycle} of {cycleInfo?.cycle_length} • {cycleInfo?.description}</p>
                     </div>
                   </div>
                </div>

                {/* AI Insight - Enhanced Display */}
                <div className="relative z-10 px-8 py-8 bg-white/40">
                   <p className="text-lg font-bold leading-relaxed text-slate-800 mb-4">
                     {isThinking && '✨ Luna is analyzing your cycle...'}
                     {!isThinking && `"${insight}"`}
                   </p>
                   {isThinking && <div className="flex items-center gap-2 text-sm text-slate-500"><div className="flex gap-1"><div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce"></div><div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div><div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div></div></div>}
                </div>

                {/* Key Metrics Grid - Enhanced Layout */}
                <div className="relative z-10 px-8 py-8 bg-gradient-to-t from-slate-50 to-transparent border-t border-slate-200/50">
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                     <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-5 border border-slate-200/70 shadow-sm hover:shadow-md transition-all">
                       <p className="text-xs font-black uppercase text-slate-500 tracking-wider mb-2">🧬 Hormone State</p>
                       <p className="text-lg font-black text-slate-900">{cycleInfo?.hormoneState}</p>
                     </div>
                     <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-5 border border-slate-200/70 shadow-sm hover:shadow-md transition-all">
                       <p className="text-xs font-black uppercase text-slate-500 tracking-wider mb-2">⚡ Metabolic Shift</p>
                       <p className="text-lg font-black text-slate-900">{cycleInfo?.metabolicFocus}</p>
                     </div>
                     <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-5 border border-rose-200/70 shadow-sm hover:shadow-md transition-all">
                       <p className="text-xs font-black uppercase text-rose-600 tracking-wider mb-2">💕 Fertility Status</p>
                       <p className="text-lg font-black text-rose-700">{cycleInfo?.pregnantChance}</p>
                     </div>
                     <div className="backdrop-blur-sm bg-white/80 rounded-2xl p-5 border border-slate-200/70 shadow-sm hover:shadow-md transition-all">
                       <p className="text-xs font-black uppercase text-slate-500 tracking-wider mb-2">📅 Next Period</p>
                       <p className="text-lg font-black text-slate-900">{cycleInfo?.nextPeriodDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                       <p className="text-xs text-slate-600 mt-1 font-bold">in {cycleInfo?.nextPeriodIn} days</p>
                     </div>
                   </div>
                </div>

                {/* Action Buttons - Bottom */}
                <div className="relative z-10 p-6 border-t border-slate-200/50 flex gap-3 bg-white/40">
                   <button 
                     onClick={() => setShowPhaseGuide(true)}
                     className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 rounded-2xl text-slate-700 text-xs font-bold uppercase tracking-widest transition-all duration-300 hover:shadow-lg"
                   >
                     📖 Phase Guide
                   </button>
                   <button 
                     onClick={() => onNavigate('protocol')}
                     className="flex-1 px-4 py-3 bg-gradient-to-r from-rose-500 to-rose-400 hover:from-rose-600 hover:to-rose-500 rounded-2xl text-white text-xs font-bold uppercase tracking-widest transition-all duration-300 hover:shadow-lg shadow-rose-500/50"
                   >
                     💪 Daily Protocol
                   </button>
                </div>
             </div>

             {/* Cycle Wheel - Below Protocol Window */}
             <div className="glass-card p-12 rounded-[56px] bg-white border-rose-50 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center text-center">
                <div className="absolute top-0 right-0 w-80 h-80 bg-rose-100/20 rounded-full blur-3xl -mr-32 -mt-32 animate-pulse"></div>
                
                <div className="relative w-72 h-72 mb-10">
                   <svg className="w-full h-full -rotate-90">
                      <circle cx="144" cy="144" r="125" stroke="#fff1f2" strokeWidth="24" fill="transparent" />
                      <circle 
                        cx="144" cy="144" r="125" stroke="#fee2e2" strokeWidth="24" fill="transparent" 
                        strokeDasharray={785} strokeDashoffset={785 - (785 * (cycleInfo?.period_length || 5)) / (cycleInfo?.cycle_length || 28)} 
                      />
                      <circle 
                        cx="144" cy="144" r="125" stroke={cycleInfo?.phaseStroke} strokeWidth="28" fill="transparent" 
                        strokeDasharray={785} strokeDashoffset={785 - (785 * (cycleInfo?.cycleProgress || 0)) / 100} 
                        strokeLinecap="round" className="transition-all duration-[2s] ease-out shadow-lg"
                      />
                   </svg>
                   <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">Day</p>
                      <span className="text-8xl font-display font-black text-slate-800">{cycleInfo?.currentDayOfCycle}</span>
                      <p className={`mt-2 text-xs font-black uppercase tracking-widest ${cycleInfo?.phaseColor}`}>{cycleInfo?.phase} Phase</p>
                   </div>
                </div>

                <div className="space-y-6 relative z-10 max-w-2xl">
                   <div className="space-y-1">
                     <h3 className="text-4xl font-display font-black text-slate-800 tracking-tighter">
                        {cycleInfo?.isPeriodUpcoming ? 'Period starting soon' : `Next period in ${cycleInfo?.nextPeriodIn} days`}
                     </h3>
                     <p className="text-slate-500 font-bold text-lg">{cycleInfo?.description}</p>
                   </div>
                   
                   <div className="flex gap-4 justify-center">
                      <div className="px-6 py-3 bg-slate-50 rounded-3xl border border-slate-100">
                         <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest mb-1">Primary Hormone</p>
                         <p className="text-sm font-black uppercase text-slate-800">{cycleInfo?.hormoneState}</p>
                      </div>
                      <div className="px-6 py-3 bg-slate-50 rounded-3xl border border-slate-100">
                         <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest mb-1">Metabolic Shift</p>
                         <p className="text-sm font-black uppercase text-slate-800">{cycleInfo?.metabolicFocus}</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}

        {viewMode === 'calendar' && (
          <div className="glass-card p-12 rounded-[48px] bg-gradient-to-br from-white via-rose-50 to-slate-50 border-rose-100 shadow-2xl animate-in fade-in zoom-in-95 duration-700">
             <div className="space-y-8">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                   <div className="space-y-2">
                      <h3 className="text-3xl font-black text-slate-900 tracking-tighter">
                         {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                      </h3>
                      <p className="text-base font-bold text-slate-600">Track your cycle and symptoms throughout the month</p>
                   </div>
                   <div className="flex gap-3">
                      <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))} className="p-3 bg-white border-2 border-rose-200 rounded-[20px] hover:bg-rose-50 hover:border-rose-400 hover:text-rose-600 transition-all shadow-sm">
                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </button>
                      <button onClick={() => setCurrentMonth(new Date())} className="px-6 py-3 bg-white border-2 border-rose-200 text-[10px] font-black uppercase tracking-widest rounded-[20px] hover:bg-rose-50 hover:border-rose-400 hover:text-rose-600 transition-all shadow-sm">Today</button>
                      <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))} className="p-3 bg-white border-2 border-rose-200 rounded-[20px] hover:bg-rose-50 hover:border-rose-400 hover:text-rose-600 transition-all shadow-sm">
                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </button>
                   </div>
                </div>

                <div className="grid grid-cols-7 gap-2">
                   {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                     <div key={d} className="text-center text-[11px] font-black uppercase text-slate-600 tracking-widest py-4 rounded-t-[16px] bg-slate-100/60 border-b-2 border-slate-200">{d}</div>
                   ))}
                   {generateCalendarDays().map((day, i) => {
                     if (!day) return <div key={`empty-${i}`} className="aspect-square"></div>;
                     
                     const dateStr = day.toISOString().split('T')[0];
                     const entry = profile?.womens_health_data?.history?.find(h => h.date === dateStr);
                     const isToday = day.toDateString() === new Date().toDateString();
                     const isPeriod = entry && entry.flow !== 'none';
                     
                     const startDate = new Date(profile?.womens_health_data?.last_cycle_start || '');
                     const diff = Math.floor((day.getTime() - startDate.getTime()) / 86400000);
                     const cycleDay = (diff % (profile?.womens_health_data?.cycle_length || 28)) + 1;
                     const isFertileDay = cycleDay >= 11 && cycleDay <= 16;
                     const isOvulationDay = cycleDay === 14;

                     return (
                       <button 
                         key={dateStr}
                         onClick={() => { setNewEntry({...newEntry, date: dateStr}); setShowLogModal(true); }}
                         className={`relative aspect-square rounded-[20px] border-2 flex flex-col items-center justify-center transition-all group overflow-hidden font-bold shadow-sm hover:shadow-md ${
                           isToday ? 'bg-gradient-to-br from-rose-500 to-rose-600 border-rose-600 text-white shadow-lg shadow-rose-300/50 transform scale-105 z-10' : 
                           isPeriod ? 'bg-gradient-to-br from-rose-200 to-rose-100 border-rose-400 text-rose-800 hover:border-rose-500 hover:shadow-md' :
                           isOvulationDay ? 'bg-gradient-to-br from-emerald-200 to-emerald-100 border-emerald-500 text-emerald-800 ring-2 ring-emerald-300 ring-offset-2 hover:shadow-md' :
                           isFertileDay ? 'bg-gradient-to-br from-sky-200 to-sky-100 border-sky-400 text-sky-800 hover:border-sky-500 hover:shadow-md' :
                           'bg-white border-slate-200 hover:border-rose-300 text-slate-700 hover:bg-rose-50/50'
                         }`}
                       >
                         <span className={`text-sm font-black tracking-tight ${isToday ? 'text-white' : ''}`}>{day.getDate()}</span>
                         <div className="flex gap-1.5 mt-1">
                            {isPeriod && <div className="w-2 h-2 rounded-full bg-rose-600 animate-pulse shadow-sm"></div>}
                            {entry?.intercourse && <div className="w-2 h-2 rounded-full bg-pink-500 shadow-sm"></div>}
                            {entry?.symptoms.length > 0 && <div className="w-2 h-2 rounded-full bg-sky-600 shadow-sm"></div>}
                         </div>
                         {isOvulationDay && <div className="absolute top-1 right-1 text-xs">✨</div>}
                       </button>
                     );
                   })}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-200 pt-8">
                   <div className="p-4 bg-white/60 rounded-[20px] border-2 border-rose-200 text-center">
                      <p className="text-2xl mb-2">🩸</p>
                      <p className="text-xs font-black uppercase text-rose-600 tracking-wider">Period Days</p>
                   </div>
                   <div className="p-4 bg-white/60 rounded-[20px] border-2 border-sky-200 text-center">
                      <p className="text-2xl mb-2">💕</p>
                      <p className="text-xs font-black uppercase text-sky-600 tracking-wider">Fertile Days</p>
                   </div>
                   <div className="p-4 bg-white/60 rounded-[20px] border-2 border-emerald-200 text-center">
                      <p className="text-2xl mb-2">✨</p>
                      <p className="text-xs font-black uppercase text-emerald-600 tracking-wider">Ovulation Day</p>
                   </div>
                   <div className="p-4 bg-white/60 rounded-[20px] border-2 border-slate-200 text-center">
                      <p className="text-2xl mb-2">📝</p>
                      <p className="text-xs font-black uppercase text-slate-600 tracking-wider">Logged Data</p>
                   </div>
                </div>
             </div>
          </div>
        )}

        {viewMode === 'hormones' && (
          <div className="glass-card p-12 rounded-[48px] bg-gradient-to-br from-white via-blue-50 to-slate-50 border-blue-100 shadow-2xl animate-in fade-in zoom-in-95 duration-700">
             <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                   <div className="space-y-2">
                      <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Hormone Visualization</h3>
                      <p className="text-base font-bold text-slate-600">Estimated hormone fluctuations across your {cycleInfo?.cycle_length} day cycle</p>
                   </div>
                   <div className="flex gap-6">
                      <div className="flex items-center gap-3 p-4 bg-white/80 rounded-[20px] border-2 border-blue-200">
                         <div className="w-4 h-4 rounded-full bg-blue-500 shadow-sm"></div>
                         <span className="text-xs font-black uppercase text-slate-700 tracking-wider">Estrogen</span>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-white/80 rounded-[20px] border-2 border-rose-200">
                         <div className="w-4 h-4 rounded-full bg-rose-500 shadow-sm"></div>
                         <span className="text-xs font-black uppercase text-slate-700 tracking-wider">Progesterone</span>
                      </div>
                   </div>
                </div>

                <div className="h-[450px] w-full bg-white/60 rounded-[32px] border-2 border-slate-200 p-6 shadow-inner">
                   <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={hormoneData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                         <defs>
                            <linearGradient id="colorEstrogen" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                               <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorProgesterone" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                               <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                            </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                         <XAxis 
                            dataKey="day" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 11, fontWeight: 700, fill: '#64748b'}} 
                         />
                         <YAxis hide />
                         <Tooltip 
                            contentStyle={{ borderRadius: '20px', border: '2px solid #e2e8f0', background: '#ffffff', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}
                            labelFormatter={(day) => `Day ${day}`}
                            formatter={(value) => [Math.round(value as number), '']}
                         />
                         <Area type="monotone" dataKey="estrogen" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorEstrogen)" />
                         <Area type="monotone" dataKey="progesterone" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorProgesterone)" />
                      </AreaChart>
                   </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 pt-8">
                   <div className="p-8 bg-gradient-to-br from-blue-50 to-sky-50 rounded-[32px] border-2 border-blue-200 hover:border-blue-400 hover:shadow-lg transition-all">
                      <div className="flex items-start gap-4">
                         <span className="text-3xl">🧬</span>
                         <div>
                            <h4 className="text-lg font-black text-slate-900 mb-2">Estrogen Curve</h4>
                            <p className="text-sm text-slate-700 font-bold leading-relaxed">
                               Estrogen peaks during ovulation (day 14), creating a surge that triggers the LH surge. The hormone builds through the follicular phase, promoting energy and confidence. Secondary rise in luteal phase supports thickened uterine lining.
                            </p>
                         </div>
                      </div>
                   </div>

                   <div className="p-8 bg-gradient-to-br from-rose-50 to-pink-50 rounded-[32px] border-2 border-rose-200 hover:border-rose-400 hover:shadow-lg transition-all">
                      <div className="flex items-start gap-4">
                         <span className="text-3xl">🌙</span>
                         <div>
                            <h4 className="text-lg font-black text-slate-900 mb-2">Progesterone Curve</h4>
                            <p className="text-sm text-slate-700 font-bold leading-relaxed">
                               Progesterone is minimal during menstrual and follicular phases. Post-ovulation, the corpus luteum produces progesterone, peaking around day 21. This prepares the uterus for potential pregnancy and increases metabolic needs.
                            </p>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}

        {viewMode === 'predictions' && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <div className="glass-card p-12 rounded-[48px] bg-gradient-to-br from-white via-blue-50 to-slate-50 border-sky-100 shadow-2xl">
                <div className="space-y-8">
                   <div className="space-y-2">
                      <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Cycle Predictions & Forecasts</h3>
                      <p className="text-base font-bold text-slate-600">Data-driven insights for your next 60 days</p>
                   </div>

                   {cycleInfo && (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        <div className="p-7 bg-gradient-to-br from-rose-500 to-rose-600 text-white rounded-[32px] border-2 border-rose-600 shadow-lg hover:shadow-xl transition-all">
                           <p className="text-xs font-black uppercase text-rose-100 tracking-widest mb-3">📍 Next Period</p>
                           <p className="text-3xl font-display font-black mb-1">{cycleInfo.nextPeriodDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                           <p className="text-sm font-bold text-rose-100">in {cycleInfo.nextPeriodIn} days</p>
                        </div>
                        <div className="p-7 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-[32px] border-2 border-emerald-600 shadow-lg hover:shadow-xl transition-all">
                           <p className="text-xs font-black uppercase text-emerald-100 tracking-widest mb-3">🎯 Ovulation Peak</p>
                           <p className="text-3xl font-display font-black mb-1">{cycleInfo.ovulationDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                           <p className="text-sm font-bold text-emerald-100">Day 14 of cycle</p>
                        </div>
                        <div className="p-7 bg-gradient-to-br from-sky-500 to-sky-600 text-white rounded-[32px] border-2 border-sky-600 shadow-lg hover:shadow-xl transition-all">
                           <p className="text-xs font-black uppercase text-sky-100 tracking-widest mb-3">💕 Fertile Window</p>
                           <p className="text-lg font-display font-black mb-1">{cycleInfo.fertileWindowStartDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — {cycleInfo.fertileWindowEndDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                           <p className="text-sm font-bold text-sky-100">Days 11-16</p>
                        </div>
                        <div className="p-7 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-[32px] border-2 border-purple-600 shadow-lg hover:shadow-xl transition-all">
                           <p className="text-xs font-black uppercase text-purple-100 tracking-widest mb-3">🌙 Current Day</p>
                           <p className="text-4xl font-display font-black mb-1">{cycleInfo.currentDayOfCycle}</p>
                           <p className="text-sm font-bold text-purple-100">of {cycleInfo.cycle_length} days</p>
                        </div>
                     </div>
                   )}

                   <div className="space-y-4 mt-8 border-t border-slate-200 pt-8">
                      <h4 className="text-xl font-black text-slate-900 uppercase tracking-wide">📅 Upcoming Phase Timelines</h4>
                      <div className="grid gap-3">
                         <div className="flex items-center justify-between p-6 bg-sky-50 rounded-[24px] border-2 border-sky-200 hover:border-sky-400 hover:shadow-md transition-all">
                            <div>
                              <p className="font-black text-slate-900">💕 Fertile Window Starts</p>
                              <p className="text-xs text-slate-600 font-bold mt-1">Begin tracking/ prepare for fertility window</p>
                            </div>
                            <span className="px-5 py-2.5 bg-sky-500 text-white rounded-full text-sm font-black whitespace-nowrap ml-4">{cycleInfo?.fertileWindowStartDate?.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                         </div>
                         <div className="flex items-center justify-between p-6 bg-emerald-50 rounded-[24px] border-2 border-emerald-200 hover:border-emerald-400 hover:shadow-md transition-all">
                            <div>
                              <p className="font-black text-slate-900">✨ Ovulation Peak (Day 14)</p>
                              <p className="text-xs text-slate-600 font-bold mt-1">Highest fertility window - peak energy & fertility</p>
                            </div>
                            <span className="px-5 py-2.5 bg-emerald-500 text-white rounded-full text-sm font-black whitespace-nowrap ml-4">{cycleInfo?.ovulationDate?.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                         </div>
                         <div className="flex items-center justify-between p-6 bg-sky-50 rounded-[24px] border-2 border-sky-200 hover:border-sky-400 hover:shadow-md transition-all">
                            <div>
                              <p className="font-black text-slate-900">💕 Fertile Window Ends</p>
                              <p className="text-xs text-slate-600 font-bold mt-1">Last day of peak fertility window</p>
                            </div>
                            <span className="px-5 py-2.5 bg-sky-500 text-white rounded-full text-sm font-black whitespace-nowrap ml-4">{cycleInfo?.fertileWindowEndDate?.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                         </div>
                         <div className="flex items-center justify-between p-6 bg-rose-50 rounded-[24px] border-2 border-rose-200 hover:border-rose-400 hover:shadow-md transition-all">
                            <div>
                              <p className="font-black text-slate-900">🩸 Next Period Starts</p>
                              <p className="text-xs text-slate-600 font-bold mt-1">New cycle begins - prepare menstrual phase</p>
                            </div>
                            <span className="px-5 py-2.5 bg-rose-500 text-white rounded-full text-sm font-black whitespace-nowrap ml-4">{cycleInfo?.nextPeriodDate?.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}

        {viewMode === 'recommendations' && cycleInfo && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <div className="glass-card p-12 rounded-[48px] bg-gradient-to-br from-white via-emerald-50 to-slate-50 border-emerald-100 shadow-2xl">
                <div className="space-y-8">
                   <div className="space-y-2">
                      <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Phase-Specific Recommendations</h3>
                      <p className="text-base font-bold text-slate-600">Optimized guidance for your {cycleInfo.phase} phase</p>
                   </div>

                   <div className="p-8 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 text-white rounded-[32px] border-2 border-emerald-600 shadow-xl">
                      <div className="space-y-3">
                         <p className="text-sm font-black uppercase tracking-widest text-emerald-100">Current Focus</p>
                         <p className="text-3xl font-black">{phaseRecommendations[cycleInfo.phase as keyof typeof phaseRecommendations]?.focus}</p>
                         <p className="text-emerald-100 text-sm leading-relaxed font-bold">Customize your routine to align with your body's natural rhythm</p>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                         <h4 className="text-xl font-black text-slate-900 uppercase tracking-wide flex items-center gap-3">
                            <span className="text-2xl">💪</span> Recommended Workouts
                         </h4>
                         <div className="grid grid-cols-2 gap-3">
                            {(phaseRecommendations[cycleInfo.phase as keyof typeof phaseRecommendations]?.workouts || []).map((workout, i) => (
                              <div key={i} className="p-5 bg-gradient-to-br from-slate-50 to-slate-50 rounded-[24px] border-2 border-slate-200 hover:border-slate-400 hover:shadow-md transition-all text-center">
                                 <p className="font-black text-slate-900 text-sm">{workout}</p>
                              </div>
                            ))}
                         </div>
                      </div>

                      <div className="space-y-4">
                         <h4 className="text-xl font-black text-slate-900 uppercase tracking-wide flex items-center gap-3">
                            <span className="text-2xl">🍎</span> Nutrition Focus
                         </h4>
                         <div className="space-y-2">
                            {(phaseRecommendations[cycleInfo.phase as keyof typeof phaseRecommendations]?.nutrition || []).map((food, i) => (
                              <div key={i} className="flex items-center gap-3 p-4 bg-gradient-to-r from-emerald-50 to-emerald-50 rounded-[20px] border-2 border-emerald-200 hover:border-emerald-400 hover:shadow-md transition-all">
                                 <span className="text-lg flex-shrink-0">✓</span>
                                 <p className="font-black text-slate-900 text-sm">{food}</p>
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>

                   <div className="border-t border-slate-200 pt-8">
                      <h4 className="text-xl font-black text-slate-900 uppercase tracking-wide flex items-center gap-3 mb-4">
                         <span className="text-2xl">💡</span> Phase-Specific Tips
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {(phaseRecommendations[cycleInfo.phase as keyof typeof phaseRecommendations]?.tips || []).map((tip, i) => (
                           <div key={i} className="flex gap-4 p-6 bg-slate-50 rounded-[24px] border-2 border-slate-200 hover:border-slate-400 hover:shadow-md transition-all">
                              <span className="text-2xl flex-shrink-0">✨</span>
                              <p className="font-bold text-slate-700 text-sm leading-relaxed">{tip}</p>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}

        {showPhaseGuide && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-slate-950/40 backdrop-blur-md animate-in fade-in duration-300">
             <div className="bg-white rounded-[56px] w-full max-w-3xl overflow-hidden shadow-2xl border border-white flex flex-col max-h-[90vh]">
                <div className="p-10 border-b border-rose-50 flex justify-between items-center bg-rose-50/20">
                   <h3 className="text-2xl font-black text-slate-800 tracking-tight">All Cycle Phases</h3>
                   <button onClick={() => setShowPhaseGuide(false)} className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-slate-400 hover:text-rose-500 transition-all text-2xl shadow-sm">×</button>
                </div>
                <div className="flex-1 overflow-y-auto p-10 space-y-8">
                   {Object.entries(phaseRecommendations).map(([phase, recs]) => (
                     <div key={phase} className="p-8 bg-slate-50 rounded-[32px] border border-slate-100">
                        <h4 className="text-xl font-black text-slate-800 mb-4">{phase} Phase</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div>
                              <p className="text-[10px] font-black uppercase text-slate-400 mb-3">Workouts</p>
                              <div className="flex flex-wrap gap-2">
                                 {recs.workouts.map((w, i) => <span key={i} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-bold">{w}</span>)}
                              </div>
                           </div>
                           <div>
                              <p className="text-[10px] font-black uppercase text-slate-400 mb-3">Foods</p>
                              <div className="flex flex-wrap gap-2">
                                 {recs.nutrition.map((n, i) => <span key={i} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-bold">{n}</span>)}
                              </div>
                           </div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        )}

        {showSettings && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-slate-950/40 backdrop-blur-md animate-in fade-in duration-300 overflow-y-auto">
             <div className="bg-white rounded-[56px] w-full max-w-lg overflow-hidden shadow-2xl border border-white flex flex-col my-12">
                <div className="p-10 border-b border-rose-50 flex justify-between items-center bg-rose-50/20">
                   <h3 className="text-2xl font-black text-slate-800 tracking-tight">Biology Profile</h3>
                   <button onClick={() => setShowSettings(false)} className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-slate-400 hover:text-rose-500 transition-all text-2xl shadow-sm">×</button>
                </div>
                <div className="p-10 space-y-8 max-h-[60vh] overflow-y-auto">
                   <div className="space-y-4">
                      <h4 className="text-sm font-black uppercase tracking-wide text-slate-800">Cycle Settings</h4>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Avg. Cycle Length (Days)</label>
                         <input type="number" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-[24px] font-bold outline-none focus:bg-white focus:border-rose-200" value={tempSettings.cycle_length} onChange={e => setTempSettings({...tempSettings, cycle_length: parseInt(e.target.value)})} />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Avg. Period Length (Days)</label>
                         <input type="number" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-[24px] font-bold outline-none focus:bg-white focus:border-rose-200" value={tempSettings.period_length} onChange={e => setTempSettings({...tempSettings, period_length: parseInt(e.target.value)})} />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Last Period Start Date</label>
                         <input type="date" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-[24px] font-bold outline-none focus:bg-white focus:border-rose-200" value={tempSettings.last_cycle_start} onChange={e => setTempSettings({...tempSettings, last_cycle_start: e.target.value})} />
                      </div>
                   </div>

                   <div className="space-y-4 pt-6 border-t border-slate-100">
                      <h4 className="text-sm font-black uppercase tracking-wide text-slate-800">Mode Settings</h4>
                      <div className="space-y-3">
                         <button 
                           onClick={() => setShowPregnancyMode(!showPregnancyMode)}
                           className={`w-full flex items-center justify-between p-5 rounded-[24px] border-2 transition-all font-bold ${profile?.womens_health_data?.pregnancy_mode ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-slate-50 border-transparent text-slate-600'}`}
                         >
                           <span>🤰 Pregnancy Mode</span>
                           {profile?.womens_health_data?.pregnancy_mode ? '✓' : '+'}
                         </button>
                         <select className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-[24px] font-bold outline-none focus:bg-white focus:border-rose-200">
                            <option>Contraception: None</option>
                            <option>Contraception: Birth Control Pill</option>
                            <option>Contraception: IUD</option>
                            <option>Contraception: Condom</option>
                            <option>Contraception: Patch</option>
                            <option>Contraception: Ring</option>
                            <option>Contraception: Shot</option>
                            <option>Contraception: Implant</option>
                         </select>
                      </div>
                   </div>
                </div>

                <div className="p-10 border-t border-rose-50 bg-white">
                   <button onClick={handleUpdateSettings} className="w-full py-5 bg-rose-500 text-white rounded-[32px] font-black text-sm uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all">Save Changes</button>
                </div>
             </div>
          </div>
        )}

        {viewMode === 'fertility' && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <div className="glass-card p-12 rounded-[48px] bg-gradient-to-br from-white via-rose-50 to-slate-50 border-rose-100 shadow-2xl">
                <div className="space-y-8">
                   <div className="space-y-2">
                      <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Fertility Window Tracker</h3>
                      <p className="text-base font-bold text-slate-600">Daily conception probability throughout your cycle</p>
                   </div>

                   <div className="h-[400px] w-full bg-white/60 rounded-[32px] border-2 border-slate-200 p-6 shadow-inner">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={fertilityData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="fertGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="day" stroke="#94a3b8" tick={{fontSize: 11, fontWeight: 700, fill: '#64748b'}} />
                          <YAxis stroke="#94a3b8" />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#ffffff', border: '2px solid #e2e8f0', borderRadius: '20px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}
                            formatter={(value) => [`${(value as number).toFixed(0)}%`, 'Fertility']}
                            labelFormatter={(day) => `Day ${day}`}
                          />
                          <ReferenceLine y={70} stroke="#f43f5e" strokeDasharray="5 5" label={{ value: 'Peak Fertility', fill: '#f43f5e', fontSize: 12, fontWeight: 700 }} />
                          <Area type="monotone" dataKey="fertility" stroke="#f43f5e" strokeWidth={3} fill="url(#fertGradient)" />
                        </AreaChart>
                      </ResponsiveContainer>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-slate-200 pt-8">
                      {[
                        { day: cycleInfo?.currentDayOfCycle, label: 'Today', fertility: fertilityData[cycleInfo?.currentDayOfCycle - 1]?.fertility || 0 }
                      ].map((item, i) => (
                        <div key={i} className="p-8 bg-gradient-to-br from-rose-100 to-rose-50 rounded-[32px] border-2 border-rose-300 shadow-lg">
                          <p className="text-xs font-black uppercase text-rose-600 tracking-widest mb-4">Current Day Fertility</p>
                          <div className="flex items-end gap-4">
                            <span className="text-5xl font-black text-rose-600">{item.fertility.toFixed(0)}%</span>
                            <p className="text-sm font-bold text-rose-700 mb-2">
                              {item.fertility > 70 ? '🔴 Peak' : item.fertility > 45 ? '🟡 High' : item.fertility > 20 ? '🟢 Moderate' : '⚪ Low'}
                            </p>
                          </div>
                        </div>
                      ))}
                   </div>

                   <div className="p-10 rounded-[32px] bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-2xl border-2 border-slate-700">
                      <h4 className="text-xl font-black mb-8 flex items-center gap-3"><span>📅</span> Fertility Information</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="flex items-start gap-4 p-6 bg-white/10 backdrop-blur-sm rounded-[24px] border border-white/20 hover:border-white/40 hover:bg-white/15 transition-all">
                            <span className="text-3xl flex-shrink-0">🌱</span>
                            <div>
                              <p className="text-sm font-black text-white mb-1">Fertile Window</p>
                              <p className="text-xs text-slate-300 leading-relaxed">Days 11-16 of your cycle - highest probability of conception occurs during this window</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-4 p-6 bg-white/10 backdrop-blur-sm rounded-[24px] border border-white/20 hover:border-white/40 hover:bg-white/15 transition-all">
                            <span className="text-3xl flex-shrink-0">💡</span>
                            <div>
                              <p className="text-sm font-black text-white mb-1">Sperm Survival</p>
                              <p className="text-xs text-slate-300 leading-relaxed">Sperm can survive up to 5 days in the fallopian tubes - timing intercourse before ovulation increases chances</p>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="flex items-start gap-4 p-6 bg-white/10 backdrop-blur-sm rounded-[24px] border border-white/20 hover:border-white/40 hover:bg-white/15 transition-all">
                            <span className="text-3xl flex-shrink-0">🎯</span>
                            <div>
                              <p className="text-sm font-black text-white mb-1">Peak Fertility Days</p>
                              <p className="text-xs text-slate-300 leading-relaxed">Days 13-15, especially day 14 - the ovulation day with the highest conception probability</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-4 p-6 bg-white/10 backdrop-blur-sm rounded-[24px] border border-white/20 hover:border-white/40 hover:bg-white/15 transition-all">
                            <span className="text-3xl flex-shrink-0">⏰</span>
                            <div>
                              <p className="text-sm font-black text-white mb-1">Ovulation Timing</p>
                              <p className="text-xs text-slate-300 leading-relaxed">Typically occurs around day 14 of a regular 28-day cycle, but varies based on your personal cycle length</p>
                            </div>
                          </div>
                        </div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}

        {viewMode === 'analytics' && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <div className="glass-card p-12 rounded-[48px] bg-gradient-to-br from-white via-purple-50 to-slate-50 border-purple-100 shadow-2xl">
                <div className="space-y-8">
                   <div className="space-y-2">
                      <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Wellness Analytics</h3>
                      <p className="text-base font-bold text-slate-600">Your health patterns and personalized insights</p>
                   </div>

                   {healthAlerts.length > 0 && (
                     <div className="space-y-3">
                        {healthAlerts.map((alert, i) => (
                          <div key={i} className="glass-card p-6 rounded-[24px] bg-amber-50 border-2 border-l-4 border-l-amber-400 shadow-md flex gap-4 hover:shadow-lg hover:border-amber-500 transition-all">
                            <span className="text-2xl flex-shrink-0">{alert.icon}</span>
                            <div className="flex-1">
                              <p className="font-black text-amber-900">{alert.message}</p>
                            </div>
                          </div>
                        ))}
                     </div>
                   )}

                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-8 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-[32px] border-2 border-emerald-300 shadow-lg hover:shadow-xl hover:border-emerald-400 transition-all">
                        <p className="text-xs font-black uppercase text-emerald-700 tracking-widest mb-4">Overall Wellness</p>
                        <div className="flex items-end gap-3">
                          <span className="text-5xl font-black text-emerald-700">{wellnessScore}</span>
                          <span className="text-sm font-bold text-emerald-600 mb-2">/ 100</span>
                        </div>
                        <div className="mt-5 w-full h-3 bg-white rounded-full overflow-hidden shadow-inner">
                          <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all" style={{ width: `${wellnessScore}%` }}></div>
                        </div>
                      </div>

                      <div className="p-8 bg-gradient-to-br from-blue-100 to-blue-50 rounded-[32px] border-2 border-blue-300 shadow-lg hover:shadow-xl hover:border-blue-400 transition-all">
                        <p className="text-xs font-black uppercase text-blue-700 tracking-widest mb-4">Avg Sleep</p>
                        <div className="flex items-end gap-2">
                          <span className="text-4xl font-black text-blue-700">
                            {profile?.womens_health_data?.history ? (profile.womens_health_data.history.slice(-7).reduce((sum, e) => sum + (e.sleep_hours || 0), 0) / Math.max(1, profile.womens_health_data.history.slice(-7).length)).toFixed(1) : '--'}
                          </span>
                          <span className="text-sm font-bold text-blue-600 mb-1">hrs</span>
                        </div>
                        <p className="text-xs text-blue-600 mt-2 font-bold">Last 7 days</p>
                      </div>

                      <div className="p-8 bg-gradient-to-br from-purple-100 to-purple-50 rounded-[32px] border-2 border-purple-300 shadow-lg hover:shadow-xl hover:border-purple-400 transition-all">
                        <p className="text-xs font-black uppercase text-purple-700 tracking-widest mb-4">Avg Energy</p>
                        <div className="flex items-end gap-2">
                          <span className="text-4xl font-black text-purple-700">
                            {profile?.womens_health_data?.history ? Math.round(profile.womens_health_data.history.slice(-7).reduce((sum, e) => sum + (e.energy_level || 0), 0) / Math.max(1, profile.womens_health_data.history.slice(-7).length)) : '--'}
                          </span>
                          <span className="text-sm font-bold text-purple-600 mb-1">/ 10</span>
                        </div>
                        <p className="text-xs text-purple-600 mt-2 font-bold">Last 7 days</p>
                      </div>
                   </div>

                   <div className="p-10 rounded-[32px] bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-2xl border-2 border-slate-700">
                      <h4 className="text-xl font-black mb-8 flex items-center gap-3"><span>📊</span> Symptom Patterns</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {Object.entries(symptomPatterns).slice(0, 6).map(([symptom, days]: [string, any]) => (
                          <div key={symptom} className="p-6 bg-white/10 backdrop-blur-sm rounded-[24px] border border-white/20 hover:border-white/40 hover:bg-white/15 transition-all">
                            <p className="text-sm font-black mb-4 capitalize text-white">{symptom}</p>
                            <div className="flex gap-2 flex-wrap">
                              {days.sort((a: number, b: number) => a - b).map((day: number) => (
                                <span key={day} className="px-4 py-2 bg-rose-500/30 border border-rose-400 rounded-full text-xs font-black text-white hover:bg-rose-500/50 transition-all">Day {day}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      {Object.keys(symptomPatterns).length === 0 && (
                        <p className="text-slate-400 italic text-center py-8 text-sm font-bold">Start logging symptoms to see patterns emerge...</p>
                      )}
                   </div>
                </div>
             </div>
          </div>
        )}

        {showLogModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-lg animate-in fade-in duration-300">
             <div className="bg-white rounded-[56px] w-full max-w-2xl overflow-hidden shadow-2xl border border-white flex flex-col max-h-[90vh] flex-col">
                {/* Header */}
                <div className="p-8 border-b border-rose-100 bg-gradient-to-r from-rose-50 to-white flex justify-between items-center sticky top-0 z-20">
                   <div className="flex-1">
                      <h3 className="text-2xl font-black text-slate-800 tracking-tight">Log Your Day</h3>
                      <p className="text-xs text-slate-500 font-bold mt-1">
                        <svg className="inline w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v2h16V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5H4v9a2 2 0 002 2h12a2 2 0 002-2V7h-2v1a1 1 0 11-2 0V7H8v1a1 1 0 11-2 0V7z"/></svg>
                        {new Date(newEntry.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                      </p>
                   </div>
                   <button onClick={() => setShowLogModal(false)} className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all text-2xl shadow-sm">×</button>
                </div>

                {/* Quick Log Buttons */}
                <div className="px-8 pt-6 pb-4 bg-white border-b border-slate-100 flex gap-3">
                   <button 
                     onClick={logPeriodStartToday}
                     className="flex-1 px-4 py-3 bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-600 font-black text-xs uppercase tracking-wider rounded-2xl transition-all"
                   >
                     🩸 Period Start
                   </button>
                   <button 
                     onClick={() => { setNewEntry({...newEntry, energy_level: 5, sleep_hours: 8, stress_level: 'medium'}); }}
                     className="flex-1 px-4 py-3 bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 text-emerald-600 font-black text-xs uppercase tracking-wider rounded-2xl transition-all"
                   >
                     ⚡ Quick Log
                   </button>
                </div>

                {/* Main Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                   {/* ESSENTIALS - Always visible */}
                   <div className="space-y-6">
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-2xl">⭐</span>
                        <div>
                          <h4 className="text-sm font-black uppercase text-rose-600 tracking-wider">Essential</h4>
                          <p className="text-xs text-slate-500">Most important to track daily</p>
                        </div>
                      </div>

                      {/* Flow Intensity */}
                      <section className="space-y-4 p-6 bg-gradient-to-br from-rose-50 to-white rounded-[32px] border-2 border-rose-100">
                         <div className="flex items-center gap-2">
                           <span className="text-xl">🩸</span>
                           <div>
                             <h5 className="text-xs font-black uppercase text-rose-700">Menstrual Flow</h5>
                             <p className="text-[10px] text-slate-500">Track flow intensity</p>
                           </div>
                         </div>
                         <div className="grid grid-cols-5 gap-2">
                           {['none', 'spotting', 'light', 'medium', 'heavy'].map(f => (
                             <button 
                               key={f} onClick={() => setNewEntry({...newEntry, flow: f as any})}
                               className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all font-bold ${newEntry.flow === f ? 'bg-rose-500 border-rose-500 text-white shadow-lg scale-105' : 'bg-white border-rose-200 text-rose-600 hover:border-rose-400'}`}
                             >
                               <span className="text-lg">{f === 'none' ? '⚪' : f === 'spotting' ? '🔴' : f === 'light' ? '🔴🔴' : f === 'medium' ? '🔴🔴🔴' : '🔴🔴🔴🔴'}</span>
                               <span className="text-[8px]">{f}</span>
                             </button>
                           ))}
                         </div>
                      </section>

                      {/* Mood */}
                      <section className="space-y-4 p-6 bg-gradient-to-br from-pink-50 to-white rounded-[32px] border-2 border-pink-100">
                         <div className="flex items-center gap-2">
                           <span className="text-xl">🧠</span>
                           <div>
                             <h5 className="text-xs font-black uppercase text-pink-700">How Are You Feeling?</h5>
                             <p className="text-[10px] text-slate-500">Select your primary mood</p>
                           </div>
                         </div>
                         <div className="grid grid-cols-4 gap-2">
                           {moodsList.map(m => (
                             <button 
                               key={m.id} onClick={() => setNewEntry({...newEntry, mood: m.id})}
                               className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${newEntry.mood === m.id ? 'bg-pink-500 border-pink-500 text-white shadow-lg scale-110' : 'bg-white border-pink-200 text-slate-600 hover:border-pink-400'}`}
                             >
                               <span className="text-2xl">{m.emoji}</span>
                               <span className="text-[7px] font-bold">{m.id}</span>
                             </button>
                           ))}
                         </div>
                      </section>

                      {/* Energy & Sleep Bundle */}
                      <div className="grid grid-cols-2 gap-4">
                        <section className="space-y-3 p-6 bg-gradient-to-br from-emerald-50 to-white rounded-[32px] border-2 border-emerald-100">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">⚡</span>
                            <div>
                              <h5 className="text-xs font-black uppercase text-emerald-700">Energy</h5>
                              <p className="text-[10px] text-slate-500">1-10 scale</p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {[1,2,3,4,5,6,7,8,9,10].map(i => (
                              <button 
                                key={i} onClick={() => setNewEntry({...newEntry, energy_level: i})}
                                className={`flex-1 py-2 rounded-lg border-2 font-black text-xs transition-all ${newEntry.energy_level === i ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-emerald-200 text-emerald-600'}`}
                              >
                                {i}
                              </button>
                            ))}
                          </div>
                        </section>

                        <section className="space-y-3 p-6 bg-gradient-to-br from-blue-50 to-white rounded-[32px] border-2 border-blue-100">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">😴</span>
                            <div>
                              <h5 className="text-xs font-black uppercase text-blue-700">Sleep</h5>
                              <p className="text-[10px] text-slate-500">Hours slept</p>
                            </div>
                          </div>
                          <input 
                            type="number" 
                            min="0" 
                            max="24" 
                            step="0.5"
                            className="w-full p-3 bg-white border-2 border-blue-200 rounded-2xl font-bold outline-none focus:border-blue-400 text-center" 
                            value={newEntry.sleep_hours} 
                            onChange={e => setNewEntry({...newEntry, sleep_hours: parseFloat(e.target.value) || 0})} 
                            placeholder="e.g., 8"
                          />
                        </section>
                      </div>
                   </div>

                   {/* OPTIONAL - Collapsible advanced sections */}
                   <details className="group">
                      <summary className="flex items-center gap-4 cursor-pointer mb-6 p-6 bg-gradient-to-r from-slate-100 to-slate-50 rounded-[28px] hover:bg-slate-200 transition-all border-2 border-slate-200 group-open:border-emerald-300">
                        <span className="text-2xl">🔬</span>
                        <div className="flex-1">
                          <h4 className="text-sm font-black uppercase text-slate-800 tracking-wider">Advanced Tracking</h4>
                          <p className="text-xs text-slate-600 font-bold">Detailed data for deeper insights</p>
                        </div>
                        <svg className="w-6 h-6 text-slate-700 group-open:rotate-180 transition-transform font-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </summary>

                      <div className="space-y-6 mt-6">
                        {/* Physical Symptoms */}
                        <section className="space-y-4 p-6 bg-gradient-to-br from-amber-50 to-white rounded-[32px] border-2 border-amber-200 hover:border-amber-400 transition-all">
                          <div className="flex items-center gap-3 mb-4">
                            <span className="text-2xl">🩹</span>
                            <div>
                              <h5 className="text-xs font-black uppercase text-amber-700 tracking-widest">Physical Symptoms</h5>
                              <p className="text-[10px] text-slate-600 font-bold">Select all that apply</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {symptomsList.map(s => (
                              <button 
                                key={s.id} onClick={() => toggleSymptom(s.id)}
                                className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all ${newEntry.symptoms.includes(s.id) ? 'bg-amber-500 border-amber-600 text-white shadow-lg scale-105' : 'bg-white border-amber-200 text-slate-600 hover:border-amber-400'}`}
                              >
                                <span className="text-lg">{s.icon}</span>
                                <span className="text-[7px] font-black leading-tight text-center">{s.label}</span>
                              </button>
                            ))}
                          </div>
                        </section>

                        {/* Cervical Mucus */}
                        <section className="space-y-4 p-6 bg-gradient-to-br from-sky-50 to-white rounded-[32px] border-2 border-sky-200 hover:border-sky-400 transition-all">
                          <div className="flex items-center gap-3 mb-4">
                            <span className="text-2xl">💧</span>
                            <div>
                              <h5 className="text-xs font-black uppercase text-sky-700 tracking-widest">Cervical Mucus</h5>
                              <p className="text-[10px] text-slate-600 font-bold">Fertility indicator</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-4 gap-2">
                            {mucusTypes.map(t => (
                              <button 
                                key={t.id} onClick={() => setNewEntry({...newEntry, mucus: t.id})}
                                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${newEntry.mucus === t.id ? 'bg-sky-500 border-sky-600 text-white shadow-lg' : 'bg-white border-sky-200 text-slate-600 hover:border-sky-400'}`}
                              >
                                <span className="text-2xl">{t.icon}</span>
                                <span className="text-[8px] font-black">{t.label}</span>
                              </button>
                            ))}
                          </div>
                        </section>

                        {/* Sexual Health & Exercise */}
                        <div className="grid grid-cols-2 gap-4">
                          <section className="space-y-3 p-6 bg-gradient-to-br from-purple-50 to-white rounded-[32px] border-2 border-purple-200 hover:border-purple-400 transition-all">
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-2xl">🏃</span>
                              <div>
                                <h5 className="text-xs font-black uppercase text-purple-700 tracking-widest">Exercise</h5>
                                <p className="text-[9px] text-slate-600 font-bold">Intensity</p>
                              </div>
                            </div>
                            <div className="space-y-2">
                              {(['none', 'light', 'moderate', 'high'] as const).map(intensity => (
                                <button 
                                  key={intensity} onClick={() => setNewEntry({...newEntry, exercise_intensity: intensity})}
                                  className={`w-full p-3 rounded-2xl border-2 transition-all font-bold text-xs uppercase tracking-wider ${newEntry.exercise_intensity === intensity ? 'bg-purple-500 border-purple-600 text-white shadow-md' : 'bg-white border-purple-200 text-purple-600 hover:border-purple-400'}`}
                                >
                                  {intensity === 'none' ? '😴 None' : intensity === 'light' ? '🚶 Light' : intensity === 'moderate' ? '🏃 Moderate' : '🔥 High'}
                                </button>
                              ))}
                            </div>
                          </section>

                          <section className="space-y-3 p-6 bg-gradient-to-br from-rose-50 to-white rounded-[32px] border-2 border-rose-200 hover:border-rose-400 transition-all">
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-2xl">❤️</span>
                              <div>
                                <h5 className="text-xs font-black uppercase text-rose-700 tracking-widest">Sexual Desire</h5>
                                <p className="text-[9px] text-slate-600 font-bold">Libido</p>
                              </div>
                            </div>
                            <div className="space-y-2">
                              {(['low', 'medium', 'high'] as const).map(desire => (
                                <button 
                                  key={desire} onClick={() => setNewEntry({...newEntry, sexual_desire: desire})}
                                  className={`w-full p-3 rounded-2xl border-2 transition-all font-bold text-xs uppercase tracking-wider ${newEntry.sexual_desire === desire ? 'bg-rose-500 border-rose-600 text-white shadow-md' : 'bg-white border-rose-200 text-rose-600 hover:border-rose-400'}`}
                                >
                                  {desire === 'low' ? '🔽 Low' : desire === 'medium' ? '➡️ Medium' : '🔼 High'}
                                </button>
                              ))}
                            </div>
                          </section>
                        </div>

                        {/* Stress & Pain */}
                        <div className="grid grid-cols-2 gap-4">
                          <section className="space-y-3 p-6 bg-gradient-to-br from-orange-50 to-white rounded-[32px] border-2 border-orange-200 hover:border-orange-400 transition-all">
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-2xl">😰</span>
                              <div>
                                <h5 className="text-xs font-black uppercase text-orange-700 tracking-widest">Stress</h5>
                                <p className="text-[9px] text-slate-600 font-bold">Level</p>
                              </div>
                            </div>
                            <div className="space-y-2">
                              {(['low', 'medium', 'high'] as const).map(stress => (
                                <button 
                                  key={stress} onClick={() => setNewEntry({...newEntry, stress_level: stress})}
                                  className={`w-full p-3 rounded-2xl border-2 transition-all font-bold text-xs uppercase tracking-wider ${newEntry.stress_level === stress ? 'bg-orange-500 border-orange-600 text-white shadow-md' : 'bg-white border-orange-200 text-orange-600 hover:border-orange-400'}`}
                                >
                                  {stress === 'low' ? '😌 Low' : stress === 'medium' ? '😐 Medium' : '😰 High'}
                                </button>
                              ))}
                            </div>
                          </section>

                          <section className="space-y-3 p-6 bg-gradient-to-br from-red-50 to-white rounded-[32px] border-2 border-red-200 hover:border-red-400 transition-all">
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-2xl">🩹</span>
                              <div>
                                <h5 className="text-xs font-black uppercase text-red-700 tracking-widest">Period Pain</h5>
                                <p className="text-[9px] text-slate-600 font-bold">0=None • 10=Severe</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-6 gap-1">
                              {[0,1,2,3,4,5,6,7,8,9,10].map(i => (
                                <button 
                                  key={i} onClick={() => setNewEntry({...newEntry, period_pain: i})}
                                  className={`py-2 rounded-lg border-2 font-black text-xs transition-all ${newEntry.period_pain === i ? 'bg-red-500 border-red-600 text-white shadow-md' : 'bg-white border-red-200 text-red-600 hover:border-red-400'}`}
                                >
                                  {i}
                                </button>
                              ))}
                            </div>
                          </section>
                        </div>

                        {/* Sexual Health */}
                        <section className="space-y-3 p-6 bg-gradient-to-br from-pink-50 to-white rounded-[32px] border-2 border-pink-200 hover:border-pink-400 transition-all">
                          <div className="flex items-center gap-3 mb-4">
                            <span className="text-2xl">💑</span>
                            <div>
                              <h5 className="text-xs font-black uppercase text-pink-700 tracking-widest">Sexual Intercourse</h5>
                              <p className="text-[9px] text-slate-600 font-bold">For fertility tracking</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setNewEntry({...newEntry, intercourse: !newEntry.intercourse})}
                            className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 transition-all font-black text-sm uppercase tracking-wider ${newEntry.intercourse ? 'bg-gradient-to-r from-pink-500 to-rose-500 border-pink-600 text-white shadow-lg' : 'bg-white border-pink-200 text-pink-600 hover:border-pink-400'}`}
                          >
                            <span>👫 Had intercourse today</span>
                            {newEntry.intercourse && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                          </button>
                        </section>
                      </div>
                   </details>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-rose-100 bg-gradient-to-r from-slate-900 to-slate-800 flex gap-3 sticky bottom-0">
                   <button 
                     onClick={() => setShowLogModal(false)}
                     className="flex-1 py-4 bg-white text-slate-800 rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-all shadow-md"
                   >
                     Cancel
                   </button>
                   <button 
                     onClick={handleLog}
                     className="flex-1 py-4 bg-gradient-to-r from-rose-500 via-rose-500 to-rose-400 text-white rounded-[24px] font-black text-sm uppercase tracking-widest shadow-lg hover:shadow-xl hover:shadow-rose-500/50 transition-all"
                   >
                     ✓ Save Entry
                   </button>
                </div>
             </div>
          </div>
        )}
        </div>
      </div>
    </Layout>
  );
};
