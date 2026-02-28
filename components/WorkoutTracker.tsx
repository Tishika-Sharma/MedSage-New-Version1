
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { WorkoutLog, UserProfile } from '../types';
import { Button } from './Button';

export const WorkoutTracker: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [workouts, setWorkouts] = useState<WorkoutLog[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [aiRecs, setAiRecs] = useState<Array<{text: string, type: string, duration: number, details: string}>>([]);
  const [buddyName, setBuddyName] = useState('Luna');
  
  // AI Protocol Options
  const [selectedLocation, setSelectedLocation] = useState<string>('home');
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(['bodyweight']);
  const [availableTime, setAvailableTime] = useState<number>(30);
  
  // Custom Builder State
  const [currentExercises, setCurrentExercises] = useState<string[]>([]);
  const [exerciseInput, setExerciseInput] = useState('');
  const [newWorkout, setNewWorkout] = useState({
    workout_type: '',
    duration_minutes: 30,
    intensity: 'moderate' as 'low' | 'moderate' | 'high',
    notes: ''
  });

  const workoutLocations = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'gym', label: 'Gym', icon: '🏋️' },
    { id: 'outdoor', label: 'Outdoor', icon: '🌳' },
    { id: 'park', label: 'Park', icon: '🏞️' },
    { id: 'studio', label: 'Studio', icon: '🎯' }
  ];

  const equipmentOptions = [
    { id: 'bodyweight', label: 'Bodyweight', icon: '💪' },
    { id: 'dumbbells', label: 'Dumbbells', icon: '⚖️' },
    { id: 'barbells', label: 'Barbells', icon: '🏃' },
    { id: 'resistance-bands', label: 'Resistance Bands', icon: '🎀' },
    { id: 'kettlebells', label: 'Kettlebells', icon: '🔔' },
    { id: 'machines', label: 'Machines', icon: '⚙️' },
    { id: 'yoga-mat', label: 'Yoga Mat', icon: '🧘' },
    { id: 'cardio', label: 'Cardio Equipment', icon: '🏃‍♂️' }
  ];

  const templates = [
    { name: 'HIIT Blast', type: 'Cardio', duration: 25, intensity: 'high', icon: '⚡', exercises: ['Burpees', 'Mountain Climbers', 'Sprint Intervals'] },
    { name: 'Power Flow', type: 'Yoga', duration: 45, intensity: 'moderate', icon: '🧘', exercises: ['Sun Salutation', 'Warrior II', 'Pigeon Pose'] },
    { name: 'Iron Routine', type: 'Strength', duration: 60, intensity: 'high', icon: '🏋️', exercises: ['Squats', 'Deadlifts', 'Bench Press'] },
    { name: 'Restorative Walk', type: 'Mobility', duration: 30, intensity: 'low', icon: '🚶', exercises: ['Leisurely Walking', 'Hip Openers'] },
  ];

  const fetchData = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const [w, p] = await Promise.all([api.getWorkouts(userId), api.getProfile(userId)]);
    setWorkouts(w);
    setProfile(p);
    setLoading(false);
  };

  useEffect(() => { 
    fetchData(); 
    generateRecommendations(); // Load initial recommendations
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
  }, []);

  const generateRecommendations = async () => {
    setIsGenerating(true);
    const userId = localStorage.getItem('medsage_user_id') || '';
    try {
      const recs = await api.getWorkoutSuggestions(userId, frequency, selectedLocation, selectedEquipment, availableTime);
      if (recs && recs.length > 0) {
        setAiRecs(recs);
      } else {
        alert('Got no recommendations. Please try again.');
      }
    } catch (e) {
      console.error('Error generating workout recommendations:', e);
      alert('Failed to generate recommendations. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLog = async (overriddenData?: any) => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const dataToLog = overriddenData || { 
      ...newWorkout,
      exercises: currentExercises,
      workout_date: new Date().toISOString().split('T')[0]
    };

    if (!dataToLog.workout_type) {
      alert("Please enter a workout name or select a template.");
      return;
    }

    setIsSyncing(true);
    await api.logWorkout(userId, dataToLog);
    await fetchData();
    setIsSyncing(false);
    setNewWorkout({ workout_type: '', duration_minutes: 30, intensity: 'moderate', notes: '' });
    setCurrentExercises([]);
  };

  const applyTemplate = (t: typeof templates[0]) => {
    setNewWorkout({
      workout_type: t.name,
      duration_minutes: t.duration,
      intensity: t.intensity as any,
      notes: `Template: ${t.type}`
    });
    setCurrentExercises(t.exercises);
  };

  const addExercise = () => {
    if (!exerciseInput.trim()) return;
    setCurrentExercises([...currentExercises, exerciseInput.trim()]);
    setExerciseInput('');
  };

  const removeExercise = (index: number) => {
    setCurrentExercises(currentExercises.filter((_, i) => i !== index));
  };

  // Activity Heatmap Calculation
  const heatmapData = useMemo(() => {
    const data = [];
    const today = new Date();
    for (let i = 27; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const count = workouts.filter(w => w.workout_date === dateStr).length;
      data.push({ date: dateStr, count });
    }
    return data;
  }, [workouts]);

  if (loading) return <div className="flex h-screen items-center justify-center bg-white"><div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <Layout activeTab="workouts" onNavigate={onNavigate} onLogout={onLogout} title="Exercise & Activity">
      <div className="max-w-6xl mx-auto space-y-12 pb-40 animate-in fade-in duration-700">
        
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-[56px] bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-600 text-white p-12 shadow-2xl">
           <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
           <div className="relative z-10">
              <h2 className="text-5xl font-black tracking-tighter mb-3">Exercise & Activity Hub</h2>
              <p className="text-lg text-emerald-100 font-bold max-w-2xl">Transform your fitness with AI-powered personalized protocols. Log workouts, track progress, and discover scientifically-optimized training plans.</p>
           </div>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="glass-card p-8 rounded-[40px] bg-gradient-to-br from-emerald-50 to-white border-emerald-100 shadow-lg">
              <p className="text-xs font-black uppercase text-emerald-600 tracking-widest mb-3">Total Workouts</p>
              <p className="text-4xl font-black text-slate-900 mb-2">{workouts.length}</p>
              <p className="text-xs font-bold text-slate-600">in your activity log</p>
           </div>
           <div className="glass-card p-8 rounded-[40px] bg-gradient-to-br from-sky-50 to-white border-sky-100 shadow-lg">
              <p className="text-xs font-black uppercase text-sky-600 tracking-widest mb-3">Average Duration</p>
              <p className="text-4xl font-black text-slate-900 mb-2">{workouts.length > 0 ? Math.round(workouts.reduce((sum, w) => sum + w.duration_minutes, 0) / workouts.length) : 0}<span className="text-xl">m</span></p>
              <p className="text-xs font-bold text-slate-600">per session</p>
           </div>
           <div className="glass-card p-8 rounded-[40px] bg-gradient-to-br from-rose-50 to-white border-rose-100 shadow-lg">
              <p className="text-xs font-black uppercase text-rose-600 tracking-widest mb-3">This Week</p>
              <p className="text-4xl font-black text-slate-900 mb-2">{workouts.filter(w => {
                const d = new Date(w.workout_date);
                const today = new Date();
                return (today.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
              }).length}</p>
              <p className="text-xs font-bold text-slate-600">workouts logged</p>
           </div>
        </div>
        
        {/* Heatmap Section */}
        <div className="glass-card p-10 rounded-[48px] bg-white border-slate-100 shadow-xl space-y-8">
           <div className="flex items-center justify-between">
              <div className="space-y-1">
                 <h4 className="text-2xl font-black text-slate-900">Activity Heatmap</h4>
                 <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Last 28 Days of Training</p>
              </div>
              <div className="flex gap-2 items-center text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                 <span>Less</span>
                 <div className="flex gap-1">
                    <div className="w-4 h-4 rounded-md bg-slate-100 border border-slate-300"></div>
                    <div className="w-4 h-4 rounded-md bg-emerald-100 border border-emerald-300"></div>
                    <div className="w-4 h-4 rounded-md bg-emerald-400 border border-emerald-500"></div>
                    <div className="w-4 h-4 rounded-md bg-emerald-600 border border-emerald-700"></div>
                 </div>
                 <span>More</span>
              </div>
           </div>
           <div className="flex flex-wrap gap-2 justify-between">
              {heatmapData.map((day, i) => (
                <div 
                   key={i} 
                   className={`w-8 h-8 md:w-10 md:h-10 rounded-lg transition-all duration-500 hover:scale-125 cursor-pointer relative group ${
                     day.count === 0 ? 'bg-slate-100 border border-slate-200' : 
                     day.count === 1 ? 'bg-emerald-200 shadow-sm shadow-emerald-200 border border-emerald-300' : 
                     day.count === 2 ? 'bg-emerald-400 shadow-md shadow-emerald-400 border border-emerald-500' : 
                     'bg-emerald-600 shadow-lg shadow-emerald-600 border border-emerald-700'
                   }`}
                >
                   <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-4 py-2 bg-slate-900 text-white text-[10px] font-black rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
                      {new Date(day.date).toLocaleDateString()} : {day.count} Workout{day.count !== 1 ? 's' : ''}
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* Templates Row */}
        <div className="space-y-8">
           <div>
              <h4 className="text-2xl font-black text-slate-900 mb-1">Quick-Start Templates</h4>
              <p className="text-sm text-slate-600 font-bold">Pre-designed workouts to get you started instantly</p>
           </div>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {templates.map((t, i) => (
                <button 
                  key={i} 
                  onClick={() => applyTemplate(t)}
                  className="glass-card p-8 rounded-[40px] bg-white border-2 border-slate-100 hover:border-emerald-300 hover:translate-y-[-6px] hover:shadow-lg transition-all group text-left"
                >
                   <div className="text-5xl mb-6 group-hover:scale-125 transition-transform">{t.icon}</div>
                   <h5 className="font-black text-slate-900 text-lg leading-tight mb-2">{t.name}</h5>
                   <div className="flex gap-2 flex-wrap">
                      <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg uppercase tracking-wider">{t.type}</span>
                      <span className="text-[9px] font-black text-slate-500 bg-slate-100 px-3 py-1 rounded-lg uppercase tracking-wider">{t.duration}m</span>
                   </div>
                </button>
              ))}
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
           {/* Custom Builder */}
           <div className="lg:col-span-6 space-y-8">
              <div>
                 <h4 className="text-2xl font-black text-slate-900 mb-1">Workout Builder</h4>
                 <p className="text-sm text-slate-600 font-bold">Create a custom training session</p>
              </div>
              <div className="glass-card p-10 rounded-[48px] bg-white border-emerald-100 space-y-8 shadow-lg">
                 <div className="space-y-3">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Session Name *</label>
                    <input 
                      className="w-full p-5 bg-slate-50 rounded-2xl font-bold outline-none border-2 border-slate-200 focus:border-emerald-400 focus:bg-white text-slate-900 transition-all placeholder:text-slate-400" 
                      placeholder="e.g. Evening Cardio Session" 
                      value={newWorkout.workout_type} 
                      onChange={e => setNewWorkout({...newWorkout, workout_type: e.target.value})} 
                    />
                 </div>
                 
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                       <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Duration (Min)</label>
                       <input type="number" className="w-full p-5 bg-slate-50 rounded-2xl font-bold outline-none border-2 border-slate-200 focus:border-emerald-400 focus:bg-white text-slate-900" value={newWorkout.duration_minutes} onChange={e => setNewWorkout({...newWorkout, duration_minutes: parseInt(e.target.value)})} />
                    </div>
                    <div className="space-y-3">
                       <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Effort Intensity</label>
                       <div className="flex bg-slate-100 rounded-2xl p-1.5 gap-1">
                          {(['low', 'moderate', 'high'] as const).map(level => (
                            <button 
                              key={level}
                              onClick={() => setNewWorkout({...newWorkout, intensity: level})}
                              className={`flex-1 py-3.5 rounded-xl text-[9px] font-black uppercase tracking-tighter transition-all ${
                                newWorkout.intensity === level 
                                  ? level === 'high' ? 'bg-rose-500 text-white shadow-lg' :
                                    level === 'moderate' ? 'bg-emerald-500 text-white shadow-lg' :
                                    'bg-sky-500 text-white shadow-lg'
                                  : 'text-slate-600 hover:bg-white hover:bg-opacity-60'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4 p-6 bg-slate-50 rounded-[28px] border-2 border-slate-200">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1 flex items-center gap-2">
                       <span>💪 Exercise Stack</span>
                       {currentExercises.length > 0 && <span className="bg-emerald-600 text-white text-[8px] px-2 py-0.5 rounded-full font-black">{currentExercises.length}</span>}
                    </label>
                    <div className="flex gap-2">
                       <input 
                         className="flex-1 p-4 bg-white rounded-2xl font-bold outline-none border-2 border-slate-200 focus:border-emerald-400 text-sm text-slate-900 placeholder:text-slate-400" 
                         placeholder="Add an exercise..." 
                         value={exerciseInput}
                         onChange={e => setExerciseInput(e.target.value)}
                         onKeyDown={e => e.key === 'Enter' && addExercise()}
                       />
                       <button onClick={addExercise} className="px-5 bg-emerald-600 text-white rounded-2xl font-black text-2xl hover:bg-emerald-700 transition-all shadow-lg">+</button>
                    </div>
                    <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto custom-scrollbar p-2 bg-white rounded-xl">
                       {currentExercises.map((ex, i) => (
                         <div key={i} className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-xs font-bold border border-emerald-600 flex items-center gap-2 animate-in zoom-in-95 shadow-md">
                            {ex}
                            <button onClick={() => removeExercise(i)} className="text-emerald-100 hover:text-white font-black text-lg ml-1">×</button>
                         </div>
                       ))}
                       {currentExercises.length === 0 && <p className="text-xs text-slate-500 font-bold italic py-4 w-full text-center">No exercises added yet</p>}
                    </div>
                 </div>

                 <Button onClick={() => handleLog()} isLoading={isSyncing} className="w-full py-6 rounded-[28px] bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-black shadow-lg hover:shadow-xl transition-all">
                    <span>📝 Create Workout</span>
                 </Button>
              </div>
           </div>

           {/* AI Hub + History */}
           <div className="lg:col-span-6 space-y-10">
              {/* AI Hub */}
              <div className="glass-card p-10 bg-gradient-to-br from-emerald-50 via-white to-emerald-50 border-emerald-200 shadow-2xl relative overflow-hidden group rounded-[48px]">
                 <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl -mr-24 -mt-24"></div>
                 <div className="absolute bottom-0 left-0 w-56 h-56 bg-teal-500/10 rounded-full blur-3xl -ml-28 -mb-28"></div>
                 
                 <div className="flex items-center justify-between mb-8 relative z-10">
                    <div className="flex items-center gap-6">
                       <div className="w-20 h-20 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-[28px] flex items-center justify-center text-4xl animate-pulse shadow-lg">🧬</div>
                       <div>
                          <h4 className="text-xs font-black uppercase text-emerald-700 tracking-[0.4em] mb-2">AI Protocol Synthesizer</h4>
                          <p className="text-sm font-bold text-emerald-600">Personalized Training Algorithms</p>
                       </div>
                    </div>
                    <div className="flex bg-white/80 backdrop-blur-sm p-1.5 rounded-2xl gap-1 border border-emerald-200">
                       {(['daily', 'weekly'] as const).map((f) => (
                         <button key={f} onClick={() => setFrequency(f)} className={`px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${frequency === f ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 hover:bg-white'}`}>{f}</button>
                       ))}
                    </div>
                 </div>

                 {/* Location Selection */}
                 <div className="mb-8 relative z-10">
                    <label className="text-xs font-black uppercase text-emerald-700 tracking-widest block mb-4 ml-1">🏋️ Workout Location</label>
                    <div className="grid grid-cols-5 gap-2">
                       {workoutLocations.map((loc) => (
                         <button
                           key={loc.id}
                           onClick={() => setSelectedLocation(loc.id)}
                           className={`p-3 rounded-2xl text-center transition-all border-2 ${
                             selectedLocation === loc.id 
                               ? 'bg-emerald-500 border-emerald-600 text-white shadow-lg' 
                               : 'bg-white border-emerald-200 text-slate-600 hover:border-emerald-400'
                           }`}
                         >
                           <div className="text-2xl mb-1">{loc.icon}</div>
                           <div className="text-[9px] font-bold">{loc.label}</div>
                         </button>
                       ))}
                    </div>
                 </div>

                 {/* Equipment Selection */}
                 <div className="mb-6">
                    <label className="text-[10px] font-black uppercase text-emerald-700 tracking-widest block mb-3">Available Equipment</label>
                    <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto custom-scrollbar pr-2">
                       {equipmentOptions.map((equip) => (
                         <button
                           key={equip.id}
                           onClick={() => {
                             if (selectedEquipment.includes(equip.id)) {
                               setSelectedEquipment(selectedEquipment.filter(e => e !== equip.id));
                             } else {
                               setSelectedEquipment([...selectedEquipment, equip.id]);
                             }
                           }}
                           className={`p-2 rounded-xl text-left transition-all border-2 text-xs ${
                             selectedEquipment.includes(equip.id)
                               ? 'bg-emerald-500 border-emerald-600 text-white'
                               : 'bg-white border-emerald-200 text-slate-600 hover:border-emerald-400'
                           }`}
                         >
                           <span className="text-lg mr-1.5">{equip.icon}</span>
                           <span className="font-bold">{equip.label}</span>
                         </button>
                       ))}
                    </div>
                 </div>
                 
                 {/* Time Duration Selection */}
                 <div className="mb-6">
                    <label className="text-[10px] font-black uppercase text-emerald-700 tracking-widest block mb-3">Available Time ⏱️</label>
                    <div className="flex items-center gap-4 bg-white border-2 border-emerald-200 rounded-2xl p-3">
                       <input 
                         type="range" 
                         min="10" 
                         max="120" 
                         step="5" 
                         value={availableTime} 
                         onChange={(e) => setAvailableTime(parseInt(e.target.value))}
                         className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                       />
                       <div className="text-center bg-emerald-50 px-4 py-2 rounded-xl">
                         <span className="text-2xl font-black text-emerald-600">{availableTime}</span>
                         <p className="text-[8px] font-black uppercase text-emerald-600 tracking-widest">minutes</p>
                       </div>
                    </div>
                    <div className="flex gap-2 mt-2 flex-wrap">
                       {[15, 30, 45, 60].map((time) => (
                         <button
                           key={time}
                           onClick={() => setAvailableTime(time)}
                           className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border-2 ${
                             availableTime === time
                               ? 'bg-emerald-500 border-emerald-600 text-white'
                               : 'bg-white border-emerald-200 text-slate-600 hover:border-emerald-400'
                           }`}
                         >
                           {time}m
                         </button>
                       ))}
                    </div>
                 </div>
                 
                 <Button onClick={generateRecommendations} isLoading={isGenerating} className="w-full mb-8 bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:shadow-lg rounded-[24px] font-black text-sm relative z-10">
                    {isGenerating ? '🔄 Analyzing Your Profile...' : '⚡ Synthesize New Protocol'}
                 </Button>

                 {aiRecs.length > 0 ? (
                   <div className="space-y-4 animate-in fade-in duration-500 relative z-10">
                      <h5 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                         <span className="text-xl">✨</span> Recommended Workouts
                         <span className="text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full">{aiRecs.length}</span>
                      </h5>
                      {aiRecs.map((rec, i) => (
                        <div key={i} className="p-6 bg-white border-2 border-emerald-200 rounded-[28px] hover:border-emerald-400 hover:shadow-lg transition-all group flex items-center justify-between">
                           <div className="flex items-center gap-4 flex-1">
                              <div className="text-3xl">{rec.type === 'Yoga' ? '🧘' : rec.type === 'Strength' ? '💪' : rec.type === 'Cardio' ? '⚡' : '🔥'}</div>
                              <div className="flex-1 min-w-0">
                                 <h6 className="font-black text-sm text-slate-900 tracking-tight mb-1">"{rec.text}"</h6>
                                 <div className="flex gap-3 flex-wrap">
                                    <span className="text-[9px] font-black uppercase text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg">⏱️ {rec.duration}m</span>
                                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">{rec.type}</span>
                                 </div>
                                 {rec.details && <p className="text-[9px] text-slate-600 mt-2 leading-relaxed">{rec.details.substring(0, 100)}</p>}
                              </div>
                           </div>
                           <button 
                             onClick={() => handleLog({ workout_type: rec.text, duration_minutes: rec.duration, intensity: 'moderate', workout_date: new Date().toISOString().split('T')[0], notes: 'AI Recommended' })}
                             className="p-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-black flex-shrink-0 shadow-md hover:shadow-lg"
                           >
                             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                           </button>
                        </div>
                      ))}
                   </div>
                 ) : (
                    <div className="text-center py-12 relative z-10">
                       <p className="text-lg text-slate-600 font-bold mb-4">🚀 Ready to synthesize protocols?</p>
                       <p className="text-xs text-slate-500 font-bold italic">Select your preferences and click "Synthesize New Protocol" to generate AI-powered workout recommendations.</p>
                    </div>
                 )}
              </div>

              {/* Recent History */}
              <div className="space-y-8">
                 <div className="flex items-center justify-between">
                    <div>
                       <h4 className="text-2xl font-black text-slate-900">Observation Log</h4>
                       <p className="text-sm text-slate-600 font-bold">Your activity history</p>
                    </div>
                    <button onClick={() => onNavigate('timeline')} className="text-xs font-black uppercase text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-4 py-2 rounded-full transition-all hover:bg-emerald-100">View Full →</button>
                 </div>
                 <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                    {workouts.slice().reverse().map(w => (
                      <div key={w.workout_id} className="p-8 bg-white rounded-[40px] border-2 border-slate-100 shadow-sm group hover:border-emerald-200 hover:shadow-md transition-all">
                         <div className="flex justify-between items-start">
                            <div className="flex items-center gap-6 flex-1">
                               <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center text-3xl transition-transform group-hover:scale-110 shadow-md ${
                                  w.intensity === 'high' ? 'bg-gradient-to-br from-rose-100 to-rose-50 text-rose-500' : 
                                  w.intensity === 'moderate' ? 'bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-500' : 
                                  'bg-gradient-to-br from-sky-100 to-sky-50 text-sky-500'
                               }`}>
                                  {w.workout_type.toLowerCase().includes('yoga') ? '🧘' : w.workout_type.toLowerCase().includes('walk') ? '🚶' : '🏋️'}
                               </div>
                               <div className="flex-1">
                                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">{new Date(w.workout_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                  <h5 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-3">{w.workout_type}</h5>
                                  <div className="flex gap-4 flex-wrap">
                                     <span className="text-xs font-black uppercase text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">⏱️ {w.duration_minutes}m</span>
                                     <span className={`text-xs font-black uppercase px-3 py-1 rounded-lg ${
                                        w.intensity === 'high' ? 'bg-rose-100 text-rose-700' : 
                                        w.intensity === 'moderate' ? 'bg-emerald-100 text-emerald-700' : 
                                        'bg-sky-100 text-sky-700'
                                     }`}>💯 {w.intensity}</span>
                                  </div>
                               </div>
                            </div>
                         </div>
                         {w.exercises && w.exercises.length > 0 && (
                           <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap gap-2">
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest w-full">Exercises:</span>
                              {w.exercises.map((ex, idx) => (
                                <span key={idx} className="px-3 py-1.5 bg-gradient-to-r from-emerald-100 to-teal-100 text-slate-700 rounded-lg text-[9px] font-black uppercase tracking-widest">{ex}</span>
                              ))}
                           </div>
                         )}
                      </div>
                    ))}
                    {!workouts.length && (
                      <div className="py-20 text-center border-4 border-dashed border-slate-200 rounded-[40px] flex flex-col items-center justify-center space-y-6">
                         <span className="text-6xl opacity-30">🧗</span>
                         <div className="space-y-2">
                            <p className="text-slate-900 font-black text-xl tracking-tight">No Workouts Yet</p>
                            <p className="text-slate-500 font-bold text-sm">Log your first movement protocol to start tracking.</p>
                         </div>
                      </div>
                    )}
                 </div>
              </div>
           </div>
        </div>
      </div>
    </Layout>
  );
};
