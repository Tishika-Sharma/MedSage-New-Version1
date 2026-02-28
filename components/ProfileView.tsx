
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Button } from './Button';
import { Logo } from './Logo';
import { UserProfile, MedicalHistory, WomensHealthData, MensHealthData, MentalHealthData } from '../types';

export const ProfileView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedProfile, setEditedProfile] = useState<UserProfile | null>(null);
  const [activeEditTab, setActiveEditTab] = useState<'personal' | 'medical' | 'lifestyle' | 'routine' | 'habits' | 'tracking'>('personal');
  
  const [inputs, setInputs] = useState({
    chronic_conditions: '',
    allergies: '',
    current_medications: '',
    past_surgeries: '',
    family_history: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const userId = localStorage.getItem('medsage_user_id') || '';
        if (!userId) {
          console.error('No user ID found in localStorage');
          setLoading(false);
          return;
        }
        
        const data = await api.getProfile(userId);
        if (data) {
          setProfile(data);
          console.log('Profile loaded:', data);
        } else {
          console.warn('No profile data returned from API');
          // Create a default profile structure
          const defaultProfile: UserProfile = {
            user_id: userId,
            email: localStorage.getItem('medsage_user_email') || 'user@example.com',
            full_name: localStorage.getItem('medsage_user_name') || 'User',
            personal_info: {
              age: 25,
              gender: (localStorage.getItem('medsage_user_gender') || 'other') as 'male' | 'female' | 'other',
              blood_type: '',
              height_cm: 170,
              weight_kg: 70,
              health_goal: 'maintenance'
            },
            medical_history: {
              chronic_conditions: [],
              allergies: [],
              current_medications: [],
              past_surgeries: [],
              family_history: []
            },
            lifestyle: {
              smoking: 'never',
              alcohol: 'occasional',
              exercise_frequency: '3-4/week',
              diet_type: 'balanced',
              meal_preference: 'veg',
              workout_location: 'indoor',
              available_equipment: ''
            },
            daily_routine: {
              wake_up_time: '7:00 AM',
              sleep_time: '11:00 PM',
              water_intake_goal: 2000
            },
            habits: {
              morning_routine: [],
              evening_routine: [],
              stress_management: [],
              hobbies: []
            },
            tracking_preferences: {
              track_womens_health: localStorage.getItem('medsage_user_gender') === 'female',
              track_mens_health: localStorage.getItem('medsage_user_gender') === 'male',
              track_mental_health: true,
              track_workouts: true,
              track_habits: true
            },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          setProfile(defaultProfile);
        }
      } catch (error: any) {
        console.error('Error fetching profile:', error);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const bmiData = useMemo(() => {
    if (!profile) return { bmi: 0, category: 'N/A', color: 'text-slate-400', progress: 0 };
    const h = (profile.personal_info.height_cm || 0) / 100;
    const w = profile.personal_info.weight_kg || 0;
    if (h === 0) return { bmi: 0, category: 'N/A', color: 'text-slate-400', progress: 0 };
    
    const bmi = parseFloat((w / (h * h)).toFixed(1));
    let category = 'Normal';
    let color = 'text-emerald-500';
    let progress = Math.min(100, Math.max(0, ((bmi - 15) / (40 - 15)) * 100));

    if (bmi < 18.5) { category = 'Underweight'; color = 'text-blue-500'; }
    else if (bmi < 25) { category = 'Healthy'; color = 'text-emerald-500'; }
    else if (bmi < 30) { category = 'Overweight'; color = 'text-amber-500'; }
    else { category = 'Obese'; color = 'text-red-500'; }

    return { bmi, category, color, progress };
  }, [profile?.personal_info.weight_kg, profile?.personal_info.height_cm]);

  const handleSave = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      await api.saveProfile(profile.user_id, profile);
      setIsEditMode(false);
      alert("Health record updated successfully.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditMode = () => {
    setEditedProfile(JSON.parse(JSON.stringify(profile)));
    setIsEditMode(true);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditedProfile(null);
  };

  const handleSaveEdit = async () => {
    if (!editedProfile) return;
    setIsSaving(true);
    try {
      await api.saveProfile(editedProfile.user_id, editedProfile);
      setProfile(editedProfile);
      setIsEditMode(false);
      alert("Personal information updated successfully.");
    } finally {
      setIsSaving(false);
    }
  };

  const updatePersonalInfo = (key: string, value: any) => {
    if (!profile) return;
    setProfile({
      ...profile,
      personal_info: { ...profile.personal_info, [key]: value }
    });
  };

  const updateEditedPersonalInfo = (key: string, value: any) => {
    if (!editedProfile) return;
    setEditedProfile({
      ...editedProfile,
      personal_info: { ...editedProfile.personal_info, [key]: value }
    });
  };

  const updateEditedBasicInfo = (key: string, value: any) => {
    if (!editedProfile) return;
    setEditedProfile({
      ...editedProfile,
      [key]: value
    });
  };

  const updateEditedLifestyle = (key: string, value: any) => {
    if (!editedProfile) return;
    setEditedProfile({
      ...editedProfile,
      lifestyle: { ...editedProfile.lifestyle, [key]: value }
    });
  };

  const updateEditedRoutine = (key: string, value: any) => {
    if (!editedProfile) return;
    setEditedProfile({
      ...editedProfile,
      daily_routine: { ...editedProfile.daily_routine, [key]: value }
    });
  };

  const updateEditedHabits = (habitType: string, value: string[]) => {
    if (!editedProfile) return;
    setEditedProfile({
      ...editedProfile,
      habits: { ...editedProfile.habits, [habitType]: value }
    });
  };

  const updateEditedTracking = (key: string, value: any) => {
    if (!editedProfile) return;
    setEditedProfile({
      ...editedProfile,
      tracking_preferences: { ...editedProfile.tracking_preferences, [key]: value }
    });
  };

  const addEditedMedicalHistory = (field: keyof MedicalHistory, value: string) => {
    if (!editedProfile || !value.trim()) return;
    setEditedProfile({
      ...editedProfile,
      medical_history: {
        ...editedProfile.medical_history,
        [field]: [...editedProfile.medical_history[field], value.trim()]
      }
    });
  };

  const removeEditedMedicalHistory = (field: keyof MedicalHistory, index: number) => {
    if (!editedProfile) return;
    setEditedProfile({
      ...editedProfile,
      medical_history: {
        ...editedProfile.medical_history,
        [field]: editedProfile.medical_history[field].filter((_, i) => i !== index)
      }
    });
  };

  const updateWomensHealth = (key: string, value: any) => {
    if (!profile) return;
    setProfile({
      ...profile,
      womens_health_data: { ...(profile.womens_health_data || { last_cycle_start: '', cycle_length: 28, history: [] }), [key]: value } as WomensHealthData
    });
  };

  const updateMensHealth = (key: string, value: any) => {
    if (!profile) return;
    setProfile({
      ...profile,
      mens_health_data: { ...(profile.mens_health_data || { testosterone_level: 0, history: [] }), [key]: value } as MensHealthData
    });
  };

  const addTag = (field: keyof MedicalHistory) => {
    const value = inputs[field].trim();
    if (!value || !profile) return;
    
    setProfile({
      ...profile,
      medical_history: {
        ...profile.medical_history,
        [field]: [...profile.medical_history[field], value]
      }
    });
    setInputs({ ...inputs, [field]: '' });
  };

  const removeTag = (field: keyof MedicalHistory, index: number) => {
    if (!profile) return;
    setProfile({
      ...profile,
      medical_history: {
        ...profile.medical_history,
        [field]: profile.medical_history[field].filter((_, i) => i !== index)
      }
    });
  };

  if (loading) return (
    <Layout activeTab="profile" onNavigate={onNavigate} onLogout={onLogout} title="Health Record">
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600"></div>
      </div>
    </Layout>
  );

  if (!profile) return (
    <Layout activeTab="profile" onNavigate={onNavigate} onLogout={onLogout} title="Health Record">
      <div className="flex h-full items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">⚠️</div>
          <h2 className="text-2xl font-black text-slate-800 mb-3">Unable to Load Profile</h2>
          <p className="text-slate-500 font-bold mb-8">There was an issue loading your health profile. This might be because:</p>
          <ul className="text-left text-sm text-slate-600 mb-8 space-y-2">
            <li>✓ Your profile data hasn't been created yet</li>
            <li>✓ The backend server might be offline</li>
            <li>✓ Network connection issue</li>
          </ul>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-emerald-500 text-white rounded-2xl font-black hover:bg-emerald-600 transition-all"
          >
            Try Again
          </button>
          <p className="text-xs text-slate-400 mt-6">Check the browser console for error details</p>
        </div>
      </div>
    </Layout>
  );

  return (
    <Layout activeTab="profile" onNavigate={onNavigate} onLogout={onLogout} title="Personal Health Record">
      <div className="max-w-4xl mx-auto space-y-10 pb-24 animate-in fade-in duration-500">
        
        {/* User Profile Header */}
        <section className="glass-card p-10 bg-gradient-to-br from-emerald-50 to-white rounded-[48px] border-2 border-emerald-100/50 shadow-lg">
           <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="space-y-4 flex-1">
                 <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center shadow-lg">
                       <Logo size={40} />
                    </div>
                    <div>
                       <h2 className="text-3xl font-display font-black text-slate-900">{profile?.full_name || 'User'}</h2>
                       <p className="text-sm text-slate-500 font-bold">{profile?.email}</p>
                    </div>
                 </div>
              </div>
              <div className="flex gap-3 items-center">
                 <button 
                    onClick={isEditMode ? handleCancelEdit : handleEditMode}
                    className={`px-6 py-3 rounded-2xl font-black transition-all ${isEditMode ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                 >
                    {isEditMode ? '✕ Cancel' : '✏️ Edit Profile'}
                 </button>
              </div>
           </div>
           <div className="grid grid-cols-3 gap-4 w-full mt-6">
              <div className="text-center p-4 bg-white rounded-2xl border border-slate-100">
                 <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Gender</p>
                 <p className="text-lg font-black text-slate-800 capitalize">{profile?.personal_info.gender || 'N/A'}</p>
              </div>
              <div className="text-center p-4 bg-white rounded-2xl border border-slate-100">
                 <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Blood Type</p>
                 <p className="text-lg font-black text-slate-800">{profile?.personal_info.blood_type || 'N/A'}</p>
              </div>
              <div className="text-center p-4 bg-white rounded-2xl border border-slate-100">
                 <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Goal</p>
                 <p className="text-sm font-black text-slate-800 capitalize">{(profile?.personal_info.health_goal || 'wellness').replace('_', ' ')}</p>
              </div>
           </div>
        </section>

        {/* Edit Mode Form - Tabbed Interface */}
        {isEditMode && editedProfile && (
          <section className="glass-card p-0 bg-white rounded-[48px] border-2 border-blue-100/50 shadow-lg animate-in slide-in-from-top-4 overflow-hidden">
            <div className="p-10 pb-6 bg-gradient-to-br from-blue-50 to-white border-b border-blue-100">
              <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                <span className="text-2xl">✏️</span>
                Edit Complete Profile
              </h3>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2 p-6 bg-slate-50 border-b border-slate-100 overflow-x-auto">
              {(['personal', 'medical', 'lifestyle', 'routine', 'habits', 'tracking'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveEditTab(tab)}
                  className={`px-6 py-3 rounded-2xl font-black text-sm transition-all whitespace-nowrap ${
                    activeEditTab === tab
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {tab === 'personal' && '👤 Personal'}
                  {tab === 'medical' && '🏥 Medical'}
                  {tab === 'lifestyle' && '🏃 Lifestyle'}
                  {tab === 'routine' && '⏰ Routine'}
                  {tab === 'habits' && '✨ Habits'}
                  {tab === 'tracking' && '📊 Tracking'}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-10 space-y-8">
              {/* Personal Tab */}
              {activeEditTab === 'personal' && (
                <div className="space-y-8 animate-in fade-in">
                  {/* Name & Email */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Full Name</label>
                      <input 
                        type="text" 
                        className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-400 transition-all"
                        value={editedProfile?.full_name || ''}
                        onChange={e => updateEditedBasicInfo('full_name', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Email</label>
                      <input 
                        type="email" 
                        className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-400 transition-all"
                        value={editedProfile?.email || ''}
                        onChange={e => updateEditedBasicInfo('email', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Gender</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['male', 'female', 'other'] as const).map(g => (
                        <button
                          key={g}
                          onClick={() => updateEditedPersonalInfo('gender', g)}
                          className={`p-4 rounded-2xl font-black transition-all border-2 ${
                            editedProfile?.personal_info.gender === g
                              ? 'bg-blue-500 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {g === 'male' && '♂️ Male'}
                          {g === 'female' && '♀️ Female'}
                          {g === 'other' && '⚪ Other'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Age */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-end px-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Current Age</label>
                      <span className="text-2xl font-black text-blue-700 bg-blue-50 px-5 py-2 rounded-2xl border border-blue-100">{editedProfile?.personal_info.age} <span className="text-xs opacity-60 ml-1">Years</span></span>
                    </div>
                    <input 
                      type="range" min="1" max="110" 
                      className="w-full h-4 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      value={editedProfile?.personal_info.age || 25} 
                      onChange={e => updateEditedPersonalInfo('age', parseInt(e.target.value))} 
                    />
                  </div>

                  {/* Height & Weight */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-4">
                      <div className="flex justify-between items-end px-2">
                        <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Height</label>
                        <span className="text-xl font-black text-blue-700 bg-blue-50 px-4 py-1.5 rounded-xl border border-blue-100">{editedProfile?.personal_info.height_cm} <span className="text-[10px] opacity-40 ml-1">CM</span></span>
                      </div>
                      <input 
                        type="range" min="50" max="250" 
                        className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        value={editedProfile?.personal_info.height_cm || 170} 
                        onChange={e => updateEditedPersonalInfo('height_cm', parseInt(e.target.value))} 
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-end px-2">
                        <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Body Weight</label>
                        <span className="text-xl font-black text-blue-700 bg-blue-50 px-4 py-1.5 rounded-xl border border-blue-100">{editedProfile?.personal_info.weight_kg} <span className="text-[10px] opacity-40 ml-1">KG</span></span>
                      </div>
                      <input 
                        type="range" min="20" max="250" 
                        className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        value={editedProfile?.personal_info.weight_kg || 70} 
                        onChange={e => updateEditedPersonalInfo('weight_kg', parseInt(e.target.value))} 
                      />
                    </div>
                  </div>

                  {/* Blood Type */}
                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Blood Type</label>
                    <select 
                      className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-400 transition-all font-bold text-slate-700"
                      value={editedProfile?.personal_info.blood_type || ''}
                      onChange={e => updateEditedPersonalInfo('blood_type', e.target.value)}
                    >
                      <option value="">Select Blood Type</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>

                  {/* Health Goal */}
                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Health Goal</label>
                    <select 
                      className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-400 transition-all font-bold text-slate-700"
                      value={editedProfile?.personal_info.health_goal || ''}
                      onChange={e => updateEditedPersonalInfo('health_goal', e.target.value as any)}
                    >
                      <option value="">Select Health Goal</option>
                      <option value="weight_loss">Weight Loss</option>
                      <option value="muscle_gain">Muscle Gain</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="stress_reduction">Stress Reduction</option>
                      <option value="energy_boost">Energy Boost</option>
                    </select>
                  </div>

                  {/* Gender-specific fields */}
                  {editedProfile?.personal_info.gender === 'female' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                      <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase text-pink-500 tracking-[0.15em]">Last Cycle Start Date</label>
                        <input 
                          type="date" 
                          className="w-full p-4 bg-white border-2 border-pink-100 rounded-2xl outline-none focus:border-pink-400 transition-all font-bold"
                          value={editedProfile?.womens_health_data?.last_cycle_start || ''}
                          onChange={e => updateEditedPersonalInfo('womens_health_data', { ...editedProfile?.womens_health_data, last_cycle_start: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase text-pink-500 tracking-[0.15em]">Cycle Length (Days)</label>
                        <input 
                          type="number" 
                          className="w-full p-4 bg-white border-2 border-pink-100 rounded-2xl outline-none focus:border-pink-400 transition-all font-bold"
                          placeholder="e.g. 28"
                          value={editedProfile?.womens_health_data?.cycle_length || ''}
                          onChange={e => updateEditedPersonalInfo('womens_health_data', { ...editedProfile?.womens_health_data, cycle_length: parseInt(e.target.value) })}
                        />
                      </div>
                    </div>
                  )}

                  {editedProfile?.personal_info.gender === 'male' && (
                    <div className="space-y-2 pt-4 border-t border-slate-200">
                      <label className="text-[11px] font-black uppercase text-blue-500 tracking-[0.15em]">Serum Testosterone (ng/dL)</label>
                      <input 
                        type="number" 
                        className="w-full p-4 bg-white border-2 border-blue-100 rounded-2xl outline-none focus:border-blue-400 transition-all font-bold"
                        placeholder="Optional: Enter most recent lab value"
                        value={editedProfile?.mens_health_data?.testosterone_level || ''}
                        onChange={e => updateEditedPersonalInfo('mens_health_data', { ...editedProfile?.mens_health_data, testosterone_level: parseFloat(e.target.value) })}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Medical Tab */}
              {activeEditTab === 'medical' && (
                <div className="space-y-8 animate-in fade-in">
                  {(['chronic_conditions', 'allergies', 'current_medications', 'past_surgeries', 'family_history'] as const).map(field => (
                    <div key={field} className="space-y-4 pb-8 border-b border-slate-100 last:border-0 last:pb-0">
                      <label className="text-[11px] font-black uppercase text-slate-500 block px-1">{field.replace(/_/g, ' ')}</label>
                      <div className="flex gap-3">
                        <input 
                          className="flex-1 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:bg-white focus:border-blue-400 transition-all" 
                          placeholder={`Add ${field.replace(/_/g, ' ')}...`}
                          value={inputs[field] || ''}
                          onChange={e => setInputs({...inputs, [field]: e.target.value})}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              addEditedMedicalHistory(field, inputs[field] || '');
                              setInputs({...inputs, [field]: ''});
                            }
                          }}
                        />
                        <button 
                          onClick={() => {
                            addEditedMedicalHistory(field, inputs[field] || '');
                            setInputs({...inputs, [field]: ''});
                          }}
                          className="px-6 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {editedProfile?.medical_history[field].map((tag, i) => (
                          <div key={i} className="px-4 py-2 bg-blue-50 border-2 border-blue-200 rounded-2xl text-xs font-bold text-blue-800 flex items-center gap-2 hover:border-blue-400 transition-all">
                            {tag}
                            <button onClick={() => removeEditedMedicalHistory(field, i)} className="text-blue-400 hover:text-blue-700 font-black">×</button>
                          </div>
                        ))}
                        {editedProfile?.medical_history[field].length === 0 && <p className="text-xs text-slate-400 italic">No items added yet</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Lifestyle Tab */}
              {activeEditTab === 'lifestyle' && (
                <div className="space-y-8 animate-in fade-in">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Smoking Status</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['never', 'former', 'current'] as const).map(status => (
                        <button
                          key={status}
                          onClick={() => updateEditedLifestyle('smoking', status)}
                          className={`p-4 rounded-2xl font-black transition-all border-2 ${
                            editedProfile?.lifestyle.smoking === status
                              ? 'bg-blue-500 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {status === 'never' && '✅ Never'}
                          {status === 'former' && '🚭 Former'}
                          {status === 'current' && '⚠️ Current'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Alcohol Consumption</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['none', 'occasional', 'regular'] as const).map(level => (
                        <button
                          key={level}
                          onClick={() => updateEditedLifestyle('alcohol', level)}
                          className={`p-4 rounded-2xl font-black transition-all border-2 ${
                            editedProfile?.lifestyle.alcohol === level
                              ? 'bg-blue-500 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {level === 'none' && '✅ None'}
                          {level === 'occasional' && '🍷 Occasional'}
                          {level === 'regular' && '⚠️ Regular'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Exercise Frequency</label>
                    <div className="grid grid-cols-2 gap-3">
                      {(['never', '1-2/week', '3-4/week', '5+/week'] as const).map(freq => (
                        <button
                          key={freq}
                          onClick={() => updateEditedLifestyle('exercise_frequency', freq)}
                          className={`p-4 rounded-2xl font-black transition-all border-2 text-sm ${
                            editedProfile?.lifestyle.exercise_frequency === freq
                              ? 'bg-blue-500 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {freq === 'never' && '😴 Never'}
                          {freq === '1-2/week' && '🚶 1-2/week'}
                          {freq === '3-4/week' && '🏃 3-4/week'}
                          {freq === '5+/week' && '⚡ 5+/week'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Meal Preference</label>
                    <div className="grid grid-cols-2 gap-3">
                      {(['veg', 'non-veg', 'vegan', 'pescatarian', 'keto'] as const).map(pref => (
                        <button
                          key={pref}
                          onClick={() => updateEditedLifestyle('meal_preference', pref)}
                          className={`p-4 rounded-2xl font-black transition-all border-2 text-sm ${
                            editedProfile?.lifestyle.meal_preference === pref
                              ? 'bg-blue-500 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {pref === 'veg' && '🥗 Vegetarian'}
                          {pref === 'non-veg' && '🍗 Non-Vegetarian'}
                          {pref === 'vegan' && '🌱 Vegan'}
                          {pref === 'pescatarian' && '🐟 Pescatarian'}
                          {pref === 'keto' && '🥓 Keto'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Workout Location</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['indoor', 'outdoor', 'nature'] as const).map(loc => (
                        <button
                          key={loc}
                          onClick={() => updateEditedLifestyle('workout_location', loc)}
                          className={`p-4 rounded-2xl font-black transition-all border-2 ${
                            editedProfile?.lifestyle.workout_location === loc
                              ? 'bg-blue-500 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {loc === 'indoor' && '🏢 Indoor'}
                          {loc === 'outdoor' && '🏙️ Outdoor'}
                          {loc === 'nature' && '🌲 Nature'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Available Equipment</label>
                    <input 
                      type="text" 
                      className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-400 transition-all"
                      placeholder="e.g. Dumbbells, Treadmill, Yoga Mat..."
                      value={editedProfile?.lifestyle.available_equipment || ''}
                      onChange={e => updateEditedLifestyle('available_equipment', e.target.value)}
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Diet Type</label>
                    <input 
                      type="text" 
                      className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-400 transition-all"
                      placeholder="e.g. Balanced, High-Protein, Mediterranean..."
                      value={editedProfile?.lifestyle.diet_type || ''}
                      onChange={e => updateEditedLifestyle('diet_type', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Routine Tab */}
              {activeEditTab === 'routine' && (
                <div className="space-y-8 animate-in fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Wake Up Time</label>
                      <input 
                        type="time" 
                        className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-400 transition-all"
                        value={editedProfile?.daily_routine?.wake_up_time || '07:00'}
                        onChange={e => updateEditedRoutine('wake_up_time', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Sleep Time</label>
                      <input 
                        type="time" 
                        className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-blue-400 transition-all"
                        value={editedProfile?.daily_routine?.sleep_time || '23:00'}
                        onChange={e => updateEditedRoutine('sleep_time', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-end px-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Daily Water Intake Goal (ml)</label>
                      <span className="text-xl font-black text-blue-700 bg-blue-50 px-4 py-1.5 rounded-xl border border-blue-100">{editedProfile?.daily_routine.water_intake_goal} <span className="text-[10px] opacity-40 ml-1">ML</span></span>
                    </div>
                    <input 
                      type="range" min="500" max="4000" step="100"
                      className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      value={editedProfile?.daily_routine.water_intake_goal || 2000} 
                      onChange={e => updateEditedRoutine('water_intake_goal', parseInt(e.target.value))} 
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Breakfast Time</label>
                      <input 
                        type="time" 
                        className="w-full p-3 bg-white border-2 border-slate-100 rounded-xl font-bold outline-none focus:border-blue-400 transition-all text-sm"
                        value={editedProfile?.daily_routine?.meal_times?.breakfast || '08:00'}
                        onChange={e => updateEditedRoutine('meal_times', { ...editedProfile?.daily_routine?.meal_times, breakfast: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Lunch Time</label>
                      <input 
                        type="time" 
                        className="w-full p-3 bg-white border-2 border-slate-100 rounded-xl font-bold outline-none focus:border-blue-400 transition-all text-sm"
                        value={editedProfile?.daily_routine?.meal_times?.lunch || '12:30'}
                        onChange={e => updateEditedRoutine('meal_times', { ...editedProfile?.daily_routine?.meal_times, lunch: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Dinner Time</label>
                      <input 
                        type="time" 
                        className="w-full p-3 bg-white border-2 border-slate-100 rounded-xl font-bold outline-none focus:border-blue-400 transition-all text-sm"
                        value={editedProfile?.daily_routine?.meal_times?.dinner || '19:30'}
                        onChange={e => updateEditedRoutine('meal_times', { ...editedProfile?.daily_routine?.meal_times, dinner: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Habits Tab */}
              {activeEditTab === 'habits' && (
                <div className="space-y-8 animate-in fade-in">
                  {(['morning_routine', 'evening_routine', 'stress_management', 'hobbies'] as const).map(habitType => (
                    <div key={habitType} className="space-y-4 pb-8 border-b border-slate-100 last:border-0 last:pb-0">
                      <label className="text-[11px] font-black uppercase text-slate-500 block px-1">{habitType.replace(/_/g, ' ')}</label>
                      <div className="flex gap-3">
                        <input 
                          className="flex-1 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:bg-white focus:border-blue-400 transition-all" 
                          placeholder={`Add ${habitType.replace(/_/g, ' ')}...`}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && (e.target as HTMLInputElement).value.trim()) {
                              const value = (e.target as HTMLInputElement).value.trim();
                              updateEditedHabits(habitType, [...(editedProfile?.habits[habitType] || []), value]);
                              (e.target as HTMLInputElement).value = '';
                            }
                          }}
                        />
                        <button 
                          onClick={(e) => {
                            const input = (e.target as HTMLButtonElement).previousElementSibling as HTMLInputElement;
                            if (input.value.trim()) {
                              updateEditedHabits(habitType, [...(editedProfile?.habits[habitType] || []), input.value.trim()]);
                              input.value = '';
                            }
                          }}
                          className="px-6 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {editedProfile?.habits[habitType].map((habit, i) => (
                          <div key={i} className="px-4 py-2 bg-blue-50 border-2 border-blue-200 rounded-2xl text-xs font-bold text-blue-800 flex items-center gap-2 hover:border-blue-400 transition-all">
                            {habit}
                            <button onClick={() => updateEditedHabits(habitType, editedProfile.habits[habitType].filter((_, idx) => idx !== i))} className="text-blue-400 hover:text-blue-700 font-black">×</button>
                          </div>
                        ))}
                        {editedProfile?.habits[habitType].length === 0 && <p className="text-xs text-slate-400 italic">No items added yet</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tracking Tab */}
              {activeEditTab === 'tracking' && (
                <div className="space-y-8 animate-in fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {(['track_womens_health', 'track_mens_health', 'track_mental_health', 'track_workouts', 'track_habits'] as const).map(pref => (
                      <button
                        key={pref}
                        onClick={() => updateEditedTracking(pref, !editedProfile?.tracking_preferences[pref])}
                        className={`p-6 rounded-2xl font-black transition-all border-2 text-left ${
                          editedProfile?.tracking_preferences[pref]
                            ? 'bg-emerald-500 text-white border-emerald-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center gap-3 justify-between">
                          <span>
                            {pref === 'track_womens_health' && '♀️ Women\'s Health'}
                            {pref === 'track_mens_health' && '♂️ Men\'s Health'}
                            {pref === 'track_mental_health' && '🧠 Mental Health'}
                            {pref === 'track_workouts' && '💪 Workouts'}
                            {pref === 'track_habits' && '✨ Habits'}
                          </span>
                          <span className="text-2xl">{editedProfile?.tracking_preferences[pref] ? '✓' : '○'}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Save/Cancel Buttons */}
            <div className="flex gap-4 p-10 bg-slate-50 border-t border-slate-100 sticky bottom-0">
              <button 
                onClick={handleSaveEdit}
                disabled={isSaving}
                className="flex-1 px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black text-lg hover:bg-emerald-600 active:scale-95 transition-all disabled:opacity-50"
              >
                {isSaving ? '💾 Saving...' : '💾 Save All Changes'}
              </button>
              <button 
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="flex-1 px-8 py-4 bg-slate-200 text-slate-700 rounded-2xl font-black text-lg hover:bg-slate-300 active:scale-95 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </section>
        )}

        {/* Core Profile Section */}
        <section className="glass-card overflow-hidden bg-white/80 rounded-[48px] border-white/40 shadow-xl">
          <div className="p-8 border-b border-slate-50 bg-emerald-50/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center shadow-lg">
                  <Logo size={28} />
                </div>
                Body Baseline
              </h3>
              <p className="text-sm text-slate-500 font-bold mt-1 ml-1">Your primary physiological measurements.</p>
            </div>
            
            <div className="bg-white px-8 py-5 rounded-[32px] border-2 border-slate-50 shadow-sm flex flex-col gap-3 min-w-[240px]">
              <div className="flex items-center justify-between gap-6">
                <div className="text-left">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current BMI</p>
                  <p className="text-3xl font-black text-black tracking-tighter">{bmiData.bmi || '--'}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Health Zone</p>
                  <p className={`text-sm font-black uppercase tracking-widest ${bmiData.color}`}>{bmiData.category}</p>
                </div>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden relative">
                 <div className={`h-full transition-all duration-1000 rounded-full ${bmiData.category === 'Healthy' ? 'bg-emerald-500' : bmiData.category === 'Overweight' ? 'bg-amber-500' : bmiData.category === 'Obese' ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${bmiData.progress}%` }}></div>
              </div>
            </div>
          </div>

          <div className="p-10 space-y-12">
            {/* Age Slider */}
            <div className="space-y-4">
              <div className="flex justify-between items-end px-2">
                <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Current Age</label>
                <span className="text-2xl font-black text-emerald-700 bg-emerald-50 px-5 py-2 rounded-2xl border border-emerald-100">{profile?.personal_info.age} <span className="text-xs opacity-60 ml-1">Years</span></span>
              </div>
              <input 
                type="range" min="1" max="110" 
                className="w-full h-4 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600 hover:accent-emerald-500 transition-all"
                value={profile?.personal_info.age || 25} 
                onChange={e => updatePersonalInfo('age', parseInt(e.target.value))} 
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Height Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-end px-2">
                  <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Height</label>
                  <span className="text-xl font-black text-black bg-blue-50 px-4 py-1.5 rounded-xl border border-blue-50">{profile?.personal_info.height_cm} <span className="text-[10px] opacity-40 ml-1">CM</span></span>
                </div>
                <input 
                  type="range" min="50" max="250" 
                  className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  value={profile?.personal_info.height_cm || 170} 
                  onChange={e => updatePersonalInfo('height_cm', parseInt(e.target.value))} 
                />
              </div>

              {/* Weight Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-end px-2">
                  <label className="text-[11px] font-black uppercase text-slate-500 tracking-[0.15em]">Body Weight</label>
                  <span className="text-xl font-black text-black bg-amber-50 px-4 py-1.5 rounded-xl border border-amber-50">{profile?.personal_info.weight_kg} <span className="text-[10px] opacity-40 ml-1">KG</span></span>
                </div>
                <input 
                  type="range" min="20" max="250" 
                  className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  value={profile?.personal_info.weight_kg || 70} 
                  onChange={e => updatePersonalInfo('weight_kg', parseInt(e.target.value))} 
                />
              </div>
            </div>

            {/* Gender-specific Data */}
            {(profile?.personal_info.gender === 'female') && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-100 animate-in slide-in-from-top-4">
                <div className="space-y-3">
                  <label className="text-[11px] font-black uppercase text-pink-500 tracking-[0.15em]">Last Cycle Start Date</label>
                  <input 
                    type="date" 
                    className="w-full p-4 bg-pink-50/30 border-2 border-pink-100 rounded-2xl outline-none focus:bg-white focus:border-pink-200 transition-all font-bold text-slate-700"
                    value={profile?.womens_health_data?.last_cycle_start || ''}
                    onChange={e => updateWomensHealth('last_cycle_start', e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black uppercase text-pink-500 tracking-[0.15em]">Cycle Length (Days)</label>
                  <input 
                    type="number" 
                    className="w-full p-4 bg-pink-50/30 border-2 border-pink-100 rounded-2xl outline-none focus:bg-white focus:border-pink-200 transition-all font-bold text-slate-700"
                    placeholder="e.g. 28"
                    value={profile?.womens_health_data?.cycle_length || ''}
                    onChange={e => updateWomensHealth('cycle_length', parseInt(e.target.value))}
                  />
                </div>
              </div>
            )}

            {(profile?.personal_info.gender === 'male') && (
              <div className="pt-8 border-t border-slate-100 animate-in slide-in-from-top-4">
                <div className="space-y-3">
                  <label className="text-[11px] font-black uppercase text-blue-500 tracking-[0.15em]">Serum Testosterone (ng/dL)</label>
                  <input 
                    type="number" 
                    className="w-full p-4 bg-blue-50/30 border-2 border-blue-100 rounded-2xl outline-none focus:bg-white focus:border-blue-200 transition-all font-bold text-slate-700"
                    placeholder="Optional: Enter most recent lab value"
                    value={profile?.mens_health_data?.testosterone_level || ''}
                    onChange={e => updateMensHealth('testosterone_level', parseFloat(e.target.value))}
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Health History Section */}
        <section className="glass-card p-10 bg-white/80 rounded-[48px] border-white/40 shadow-xl space-y-10">
           <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
              <span className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center shadow-sm">🏥</span>
              Health History & Conditions
           </h3>
           
           {(['chronic_conditions', 'allergies', 'current_medications'] as const).map(field => (
             <div key={field} className="space-y-4">
                <label className="text-[11px] font-black uppercase text-slate-500 block px-1">{field.replace(/_/g, ' ')}</label>
                <div className="flex gap-3">
                  <input 
                    className="flex-1 p-5 bg-slate-50 border-2 border-transparent rounded-2xl font-bold outline-none focus:bg-white focus:border-emerald-200 transition-all" 
                    placeholder={`Enter ${field.replace(/_/g, ' ')}...`}
                    value={inputs[field]}
                    onChange={e => setInputs({...inputs, [field]: e.target.value})}
                    onKeyDown={e => e.key === 'Enter' && addTag(field)}
                  />
                  <button onClick={() => addTag(field)} className="px-8 bg-black text-white rounded-2xl font-black text-xl hover:bg-emerald-600 transition-colors">+</button>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                   {profile?.medical_history[field].map((tag, i) => (
                     <div key={i} className="px-5 py-2.5 bg-white border-2 border-slate-100 rounded-2xl text-xs font-bold text-slate-700 flex items-center gap-3 group hover:border-emerald-200 transition-all">
                        {tag}
                        <button onClick={() => removeTag(field, i)} className="text-slate-300 hover:text-rose-500 font-black text-lg">×</button>
                     </div>
                   ))}
                   {profile?.medical_history[field].length === 0 && <p className="text-xs text-slate-400 italic px-2">No items listed yet.</p>}
                </div>
             </div>
           ))}
        </section>

        <div className="glass-card p-10 bg-black text-white border-none shadow-2xl rounded-[48px] flex flex-col md:flex-row justify-between items-center gap-10">
           <div className="space-y-2 text-center md:text-left">
              <h4 className="text-2xl font-black">Sync Health Record</h4>
              <p className="text-slate-400 font-bold max-w-xs text-xs">Keeping this updated helps Luna provide more accurate clinical advice tailored to you.</p>
           </div>
           <Button onClick={handleSave} isLoading={isSaving} className="px-16 py-6 text-lg font-black rounded-3xl bg-emerald-500 text-white border-emerald-400 shadow-emerald-500/20 active:scale-95 transition-all">
             Save Record
           </Button>
        </div>
      </div>
    </Layout>
  );
};
