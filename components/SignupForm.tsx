
import React, { useState } from 'react';
import { api } from '../services/api';
import { Button } from './Button';
import { Logo } from './Logo';

interface SignupFormProps {
  onNavigate: (page: any) => void;
}

export const SignupForm: React.FC<SignupFormProps> = ({ onNavigate }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<any>({
    email: '',
    password: '',
    full_name: '',
    age: 25,
    gender: 'other',
    weight_kg: 70,
    height_cm: 170,
    health_goal: 'maintenance',
    blood_type: '',
    chronic_conditions: [],
    allergies: [],
    smoking: 'never',
    alcohol: 'none',
    exercise_frequency: 'never',
    diet_type: 'balanced',
    meal_preference: 'veg',
    workout_location: 'indoor',
    available_equipment: '',
    wake_up_time: '07:00',
    sleep_time: '23:00'
  });
  
  const [otherCondition, setOtherCondition] = useState('');
  const [otherAllergy, setOtherAllergy] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    console.log('SignupForm mounted, step:', step);
  }, [step]);

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const commonConditions = [
    'Asthma', 'Diabetes Type 1', 'Diabetes Type 2', 'Hypertension', 
    'Heart Disease', 'Thyroid Disorder', 'Anxiety', 'Depression', 'Arthritis'
  ];

  const commonAllergies = [
    'Peanuts', 'Tree Nuts', 'Dairy', 'Eggs', 'Wheat / Gluten', 
    'Shellfish', 'Fish', 'Soy', 'Latex'
  ];

  const toggleItem = (field: string, item: string) => {
    const list = formData[field];
    if (list.includes(item)) {
      setFormData({ ...formData, [field]: list.filter((i: string) => i !== item) });
    } else {
      setFormData({ ...formData, [field]: [...list, item] });
    }
  };

  const handleOtherAdd = (field: string, value: string, setter: any) => {
    if (!value.trim()) return;
    setFormData({ ...formData, [field]: [...formData[field], value.trim()] });
    setter('');
  };

  const validateStep = (): boolean => {
    if (step === 1) {
      if (!formData.full_name.trim()) {
        setError('Please enter your full name');
        return false;
      }
      if (!formData.email.includes('@')) {
        setError('Please enter a valid email');
        return false;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return false;
      }
    }
    if (step === 2) {
      if (formData.age < 13 || formData.age > 120) {
        setError('Please enter a valid age (13-120)');
        return false;
      }
      if (formData.weight_kg < 20 || formData.weight_kg > 300) {
        setError('Please enter a valid weight (20-300kg)');
        return false;
      }
      if (formData.height_cm < 100 || formData.height_cm > 250) {
        setError('Please enter a valid height (100-250cm)');
        return false;
      }
    }
    if (step === 3) {
      if (!formData.smoking) { 
        setError('Please select your smoking status'); 
        return false; 
      }
      if (!formData.alcohol) { 
        setError('Please select your alcohol consumption'); 
        return false; 
      }
      if (!formData.exercise_frequency) { 
        setError('Please select your exercise frequency'); 
        return false; 
      }
    }
    if (step === 4) {
      // Medical conditions are optional
      setError('');
      return true;
    }
    if (step === 5) {
      // Allergies are optional
      setError('');
      return true;
    }
    if (step === 6) {
      if (!formData.workout_location) { 
        setError('Please select your workout location'); 
        return false; 
      }
      if (!formData.wake_up_time) { 
        setError('Please set your wake up time'); 
        return false; 
      }
      if (!formData.sleep_time) { 
        setError('Please set your sleep time'); 
        return false; 
      }
    }
    if (step === 7) {
      if (!formData.meal_preference) { 
        setError('Please select your diet preference'); 
        return false; 
      }
      if (!formData.health_goal) { 
        setError('Please select your health goal'); 
        return false; 
      }
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep()) {
      return;
    }
    
    if (step < 8) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      console.log('Submitting signup with data:', formData);
      const res = await api.signup(formData);
      console.log('Signup response:', res);
      setLoading(false);
      
      if (res.success && res.token) {
        // Login directly with token
        console.log('SignupForm: Saving to localStorage - gender:', formData.gender);
        localStorage.setItem('medsage_token', res.token);
        localStorage.setItem('medsage_user_id', res.user_id);
        localStorage.setItem('medsage_user_name', formData.full_name || 'User');
        localStorage.setItem('medsage_user_email', formData.email);
        localStorage.setItem('medsage_user_gender', formData.gender || 'other');
        console.log('Signup successful, saved gender:', localStorage.getItem('medsage_user_gender'), 'navigating to dashboard');
        onNavigate('dashboard');
      } else {
        console.error('Signup failed:', res);
        setError(res.message || 'Signup failed. Please try again.');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      setLoading(false);
      setError(error.message || 'An error occurred during signup. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-slate-50 flex flex-col justify-center items-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none -z-0 opacity-30">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>
      
      <div className="max-w-2xl w-full p-12 relative z-10 bg-white/95 backdrop-blur-xl shadow-2xl rounded-3xl border border-emerald-100/50">
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full scale-150 animate-pulse"></div>
            <Logo size={80} className="relative z-10 animate-float" />
          </div>
          <h2 className="text-4xl font-display font-black text-slate-900 tracking-tight">Your Health Profile</h2>
          <p className="text-slate-500 font-bold text-base mt-3">Let's build your simple health plan.</p>
          
          <div className="w-full py-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Step {step} of 8</span>
              <span className="text-[10px] font-bold text-slate-300">{Math.round((step / 8) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div className="bg-emerald-500 h-full transition-all duration-300" style={{width: `${(step / 8) * 100}%`}}></div>
            </div>
          </div>
          
          <div className="flex gap-2 mt-6 w-full">
            {[1, 2, 3, 4, 5, 6, 7].map(s => (
              <div key={s} className={`h-2 flex-1 rounded-full transition-all duration-700 ${s <= step ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-slate-200'}`} />
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm font-bold flex items-center gap-3">
            <span>⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome! Who are you?</h3>
              <input type="text" placeholder="Full Name" required className="w-full px-8 py-5 bg-slate-100 border-2 border-transparent rounded-2xl focus:bg-white focus:border-emerald-500 outline-none font-semibold text-lg text-slate-900 placeholder-slate-400" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} />
              <input type="email" placeholder="Email" required className="w-full px-8 py-5 bg-slate-100 border-2 border-transparent rounded-2xl focus:bg-white focus:border-emerald-500 outline-none font-semibold text-lg text-slate-900 placeholder-slate-400" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              <input type="password" placeholder="Password" required className="w-full px-8 py-5 bg-slate-100 border-2 border-transparent rounded-2xl focus:bg-white focus:border-emerald-500 outline-none font-semibold text-lg text-slate-900 placeholder-slate-400" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right">
              <h3 className="text-xl font-bold text-black tracking-tight">Basic Body Info</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Age</label>
                  <input type="number" className="w-full px-8 py-5 bg-slate-50 border-2 border-transparent rounded-[28px] outline-none font-bold text-lg" value={formData.age} onChange={e => setFormData({...formData, age: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Gender</label>
                  <select className="w-full px-8 py-5 bg-slate-50 border-2 border-transparent rounded-[28px] outline-none font-bold text-lg" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as any})}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Weight (kg)</label>
                  <input type="number" className="w-full px-8 py-5 bg-slate-50 border-2 border-transparent rounded-[28px] outline-none font-bold text-lg" value={formData.weight_kg} onChange={e => setFormData({...formData, weight_kg: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Height (cm)</label>
                  <input type="number" className="w-full px-8 py-5 bg-slate-50 border-2 border-transparent rounded-[28px] outline-none font-bold text-lg" value={formData.height_cm} onChange={e => setFormData({...formData, height_cm: parseInt(e.target.value)})} />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in slide-in-from-right">
              <h3 className="text-xl font-bold text-black tracking-tight">Daily Habits</h3>
              <div className="space-y-6">
                 <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Smoking</label>
                    <div className="flex gap-2">
                       {['never', 'former', 'current'].map(s => (
                         <button key={s} type="button" onClick={() => setFormData({...formData, smoking: s})} className={`flex-1 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest border-2 transition-all ${formData.smoking === s ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-slate-50 border-transparent text-slate-400'}`}>
                           {s}
                         </button>
                       ))}
                    </div>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Alcohol</label>
                    <div className="flex gap-2">
                       {['none', 'occasional', 'regular'].map(a => (
                         <button key={a} type="button" onClick={() => setFormData({...formData, alcohol: a})} className={`flex-1 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest border-2 transition-all ${formData.alcohol === a ? 'bg-sky-50 border-sky-500 text-sky-700' : 'bg-slate-50 border-transparent text-slate-400'}`}>
                           {a}
                         </button>
                       ))}
                    </div>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Exercise Frequency</label>
                    <select className="w-full px-8 py-5 bg-slate-50 border-2 border-transparent rounded-[28px] outline-none font-bold" value={formData.exercise_frequency} onChange={e => setFormData({...formData, exercise_frequency: e.target.value})}>
                      <option value="never">Never</option>
                      <option value="1-2/week">1-2 times / week</option>
                      <option value="3-4/week">3-4 times / week</option>
                      <option value="5+/week">5+ times / week</option>
                    </select>
                 </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in slide-in-from-right">
              <h3 className="text-xl font-bold text-black tracking-tight">Health History</h3>
              <p className="text-slate-500 font-bold text-sm">Select any conditions you have:</p>
              <div className="grid grid-cols-2 gap-3">
                 {commonConditions.map(c => (
                   <button 
                     key={c} type="button" onClick={() => toggleItem('chronic_conditions', c)}
                     className={`p-4 rounded-2xl text-xs font-bold border-2 transition-all text-left ${formData.chronic_conditions.includes(c) ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-slate-50 border-transparent text-slate-400'}`}
                   >
                     {formData.chronic_conditions.includes(c) ? '✓ ' : '+ '}{c}
                   </button>
                 ))}
              </div>
              <div className="flex gap-2">
                 <input className="flex-1 px-6 py-4 bg-slate-50 rounded-2xl outline-none text-sm font-bold border-2 border-transparent focus:border-emerald-200" placeholder="Other conditions..." value={otherCondition} onChange={e => setOtherCondition(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleOtherAdd('chronic_conditions', otherCondition, setOtherCondition))} />
                 <button type="button" onClick={() => handleOtherAdd('chronic_conditions', otherCondition, setOtherCondition)} className="px-6 bg-slate-900 text-white rounded-2xl font-black">+</button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6 animate-in slide-in-from-right">
              <h3 className="text-xl font-bold text-black tracking-tight">Allergies</h3>
              <p className="text-slate-500 font-bold text-sm">Do you have any allergies?</p>
              <div className="grid grid-cols-2 gap-3">
                 {commonAllergies.map(a => (
                   <button 
                     key={a} type="button" onClick={() => toggleItem('allergies', a)}
                     className={`p-4 rounded-2xl text-xs font-bold border-2 transition-all text-left ${formData.allergies.includes(a) ? 'bg-amber-50 border-amber-500 text-amber-700' : 'bg-slate-50 border-transparent text-slate-400'}`}
                   >
                     {formData.allergies.includes(a) ? '✓ ' : '+ '}{a}
                   </button>
                 ))}
              </div>
              <div className="flex gap-2">
                 <input className="flex-1 px-6 py-4 bg-slate-50 rounded-2xl outline-none text-sm font-bold border-2 border-transparent focus:border-amber-200" placeholder="Other allergies..." value={otherAllergy} onChange={e => setOtherAllergy(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleOtherAdd('allergies', otherAllergy, setOtherAllergy))} />
                 <button type="button" onClick={() => handleOtherAdd('allergies', otherAllergy, setOtherAllergy)} className="px-6 bg-slate-900 text-white rounded-2xl font-black">+</button>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-6 animate-in slide-in-from-right">
              <h3 className="text-xl font-bold text-black tracking-tight">Fitness & Schedule</h3>
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Workout Location</label>
                  <div className="grid grid-cols-2 gap-2">
                     {['indoor', 'outdoor', 'gym', 'both'].map(loc => (
                       <button key={loc} type="button" onClick={() => setFormData({...formData, workout_location: loc})} className={`py-4 rounded-2xl font-bold text-xs uppercase tracking-widest border-2 transition-all ${formData.workout_location === loc ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-slate-50 border-transparent text-slate-400'}`}>
                         {loc === 'indoor' ? '🏠 Indoor' : loc === 'outdoor' ? '🌳 Outdoor' : loc === 'gym' ? '🏋️ Gym' : '🔄 Both'}
                       </button>
                     ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Available Equipment</label>
                  <input type="text" placeholder="e.g., dumbbells, resistance bands, yoga mat" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none text-sm font-bold border-2 border-transparent focus:border-blue-200" value={formData.available_equipment} onChange={e => setFormData({...formData, available_equipment: e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Wake Up Time</label>
                  <input type="time" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none text-sm font-bold border-2 border-transparent focus:border-purple-200" value={formData.wake_up_time} onChange={e => setFormData({...formData, wake_up_time: e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Sleep Time</label>
                  <input type="time" className="w-full px-6 py-4 bg-slate-50 rounded-2xl outline-none text-sm font-bold border-2 border-transparent focus:border-purple-200" value={formData.sleep_time} onChange={e => setFormData({...formData, sleep_time: e.target.value})} />
                </div>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-6 animate-in slide-in-from-right">
              <h3 className="text-xl font-bold text-black tracking-tight">Fuel & Body</h3>
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Diet Preference</label>
                  <div className="grid grid-cols-2 gap-2">
                     {['veg', 'non-veg', 'vegan', 'keto'].map(p => (
                       <button key={p} type="button" onClick={() => setFormData({...formData, meal_preference: p})} className={`py-4 rounded-2xl font-bold text-xs uppercase tracking-widest border-2 transition-all ${formData.meal_preference === p ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-slate-50 border-transparent text-slate-400'}`}>
                         {p}
                       </button>
                     ))}
                  </div>
                </div>
                <div className="space-y-3">
                   <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Main Health Goal</label>
                   <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'weight_loss', label: 'Weight Loss' },
                        { id: 'muscle_gain', label: 'Muscle Gain' },
                        { id: 'maintenance', label: 'Maintenance' },
                        { id: 'stress_reduction', label: 'Reduce Stress' }
                      ].map(g => (
                        <button key={g.id} type="button" onClick={() => setFormData({...formData, health_goal: g.id as any})} className={`py-4 rounded-2xl font-bold text-[10px] uppercase tracking-widest border-2 transition-all ${formData.health_goal === g.id ? 'bg-black border-black text-white shadow-lg' : 'bg-slate-50 border-transparent text-slate-400'}`}>
                          {g.label}
                        </button>
                      ))}
                   </div>
                </div>
              </div>
            </div>
          )}

          {step === 8 && (
            <div className="space-y-6 animate-in slide-in-from-right text-center">
              <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center text-6xl mx-auto mb-6">🚀</div>
              <h3 className="text-2xl font-bold text-black tracking-tight">Ready to launch!</h3>
              <p className="text-slate-500 font-bold">Your profile is complete. Luna is ready to help you on your new journey.</p>
              
              <div className="bg-slate-50 p-6 rounded-3xl text-left space-y-2 mt-8">
                 <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Summary</p>
                 <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[10px] font-black uppercase">{formData.gender}</span>
                    <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[10px] font-black uppercase">{formData.meal_preference}</span>
                    <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[10px] font-black uppercase">{formData.health_goal.replace('_', ' ')}</span>
                 </div>
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-6">
            {step > 1 && (
              <button type="button" onClick={prevStep} className="flex-1 py-5 bg-slate-100 text-slate-400 rounded-[28px] font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all">Back</button>
            )}
            <Button type="submit" isLoading={loading} className="flex-[2] py-5 text-sm font-black rounded-[28px] shadow-2xl active:scale-95 transition-all">
              {step === 8 ? 'Start My Journey' : 'Continue'}
            </Button>
          </div>
        </form>
      </div>
      <p className="mt-8 text-[10px] font-bold text-slate-400 uppercase tracking-[0.6em] animate-pulse">All data stays private with you</p>
    </div>
  );
};
