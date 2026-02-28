import React, { useState, useEffect } from 'react';
import { Button } from './Button';

interface Exercise {
  name: string;
  sets: number;
  reps: number;
  duration_minutes?: number;
  intensity: 'low' | 'moderate' | 'high';
  muscle_groups: string[];
  rest_seconds: number;
  form_tip?: string;
  breathing_pattern?: string;
  progression_strategy?: string;
  reps_description?: string;
  engagement_tips?: string;
  alternative?: string;
}

interface WorkoutProtocol {
  success: boolean;
  exercises: Exercise[];
  totalDuration: number;
  goal: string;
  environment: string;
  equipment: string;
  fitnessLevel?: string;
  userInfo?: {
    age: number;
    bmi: number;
    injuries: string;
  };
  tips?: {
    warmup?: string;
    cooldown?: string;
    progression?: string;
    recovery?: string;
    breathing?: string;
    nutrition?: string;
    safety?: string;
    modifications?: string;
  };
  advancedFeatures?: {
    progressiveOverload?: string;
    periodization?: string;
    muscleRecovery?: string;
  };
}

export const WorkoutDetailView: React.FC<{
  workout: WorkoutProtocol;
  onClose: () => void;
  onStart?: () => void;
}> = ({ workout, onClose, onStart }) => {
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'exercises' | 'details' | 'tips'>('exercises');

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'high': return 'bg-rose-100 text-rose-700 border-rose-300';
      case 'moderate': return 'bg-emerald-100 text-emerald-700 border-emerald-300';
      case 'low': return 'bg-sky-100 text-sky-700 border-sky-300';
      default: return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const getIntensityIcon = (intensity: string) => {
    switch (intensity) {
      case 'high': return '⚡';
      case 'moderate': return '💪';
      case 'low': return '🌊';
      default: return '⚙️';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[48px] max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-8 text-white">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-4xl font-black mb-2 tracking-tight">
                {workout.goal.charAt(0).toUpperCase() + workout.goal.slice(1)} Protocol
              </h2>
              <p className="text-emerald-100 text-sm font-bold">
                {workout.totalDuration} min • {workout.environment} • {workout.equipment}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-12 h-12 bg-white/20 hover:bg-white/30 rounded-2xl flex items-center justify-center font-black text-xl transition-all"
            >
              ✕
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-emerald-100 text-xs font-black uppercase">Duration</p>
              <p className="text-2xl font-black">{workout.totalDuration}m</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3">
              <p className="text-emerald-100 text-xs font-black uppercase">Exercises</p>
              <p className="text-2xl font-black">{workout.exercises.length}</p>
            </div>
            {workout.userInfo && (
              <>
                <div className="bg-white/10 rounded-2xl p-3">
                  <p className="text-emerald-100 text-xs font-black uppercase">BMI</p>
                  <p className="text-2xl font-black">{workout.userInfo.bmi}</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-3">
                  <p className="text-emerald-100 text-xs font-black uppercase">Fitness Level</p>
                  <p className="text-lg font-black">{workout.fitnessLevel || 'Intermediate'}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 flex">
          {(['exercises', 'details', 'tips'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 px-6 font-black uppercase text-sm tracking-widest border-b-4 transition-all ${
                activeTab === tab
                  ? 'text-emerald-600 border-emerald-600'
                  : 'text-slate-400 border-transparent hover:text-slate-600'
              }`}
            >
              {tab === 'exercises' && '🏋️ Exercises'}
              {tab === 'details' && '📋 Details'}
              {tab === 'tips' && '💡 Tips'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-280px)]">
          {/* Exercises Tab */}
          {activeTab === 'exercises' && (
            <div className="p-8 space-y-4">
              {workout.exercises.map((exercise, idx) => (
                <div
                  key={idx}
                  className="border-2 border-slate-200 rounded-3xl overflow-hidden hover:border-emerald-300 transition-all"
                >
                  {/* Exercise Header */}
                  <button
                    onClick={() => setExpandedExercise(expandedExercise === idx ? null : idx)}
                    className="w-full p-6 bg-gradient-to-r from-slate-50 to-white hover:from-emerald-50 hover:to-emerald-50 flex items-center justify-between transition-all"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="text-3xl font-black text-slate-400">{idx + 1}</div>
                      <div className="text-left flex-1">
                        <h4 className="text-lg font-black text-slate-800 mb-1">
                          {exercise.name}
                        </h4>
                        <div className="flex gap-3 flex-wrap">
                          {exercise.sets && (
                            <span className="text-xs font-bold bg-slate-100 px-3 py-1 rounded-lg text-slate-600">
                              {exercise.sets} sets
                            </span>
                          )}
                          {exercise.reps && (
                            <span className="text-xs font-bold bg-slate-100 px-3 py-1 rounded-lg text-slate-600">
                              {exercise.reps_description || `${exercise.reps} reps`}
                            </span>
                          )}
                          <span className={`text-xs font-bold px-3 py-1 rounded-lg border ${getIntensityColor(exercise.intensity)}`}>
                            {getIntensityIcon(exercise.intensity)} {exercise.intensity}
                          </span>
                          {exercise.rest_seconds > 0 && (
                            <span className="text-xs font-bold bg-amber-100 text-amber-700 px-3 py-1 rounded-lg">
                              ⏱️ {exercise.rest_seconds}s rest
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-2xl transition-transform" style={{transform: expandedExercise === idx ? 'rotate(180deg)' : 'rotate(0)'}}>
                        ▼
                      </div>
                    </div>
                  </button>

                  {/* Exercise Details */}
                  {expandedExercise === idx && (
                    <div className="bg-slate-50 border-t border-slate-200 p-6 space-y-6 animate-in slide-in-from-top duration-300">
                      {/* Muscle Groups */}
                      {exercise.muscle_groups && exercise.muscle_groups.length > 0 && (
                        <div>
                          <h5 className="text-xs font-black uppercase text-slate-600 tracking-widest mb-3">
                            🎯 Target Muscles
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {exercise.muscle_groups.map((muscle, i) => (
                              <span
                                key={i}
                                className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-xl font-bold text-sm capitalize"
                              >
                                {muscle}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Form Tip */}
                      {exercise.form_tip && (
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                          <h5 className="text-xs font-black uppercase text-blue-700 tracking-widest mb-2">
                            📐 Proper Form
                          </h5>
                          <p className="text-sm text-blue-800 font-semibold">{exercise.form_tip}</p>
                        </div>
                      )}

                      {/* Breathing Pattern */}
                      {exercise.breathing_pattern && (
                        <div className="bg-teal-50 border-l-4 border-teal-500 p-4 rounded-lg">
                          <h5 className="text-xs font-black uppercase text-teal-700 tracking-widest mb-2">
                            🫁 Breathing Pattern
                          </h5>
                          <p className="text-sm text-teal-800 font-semibold">{exercise.breathing_pattern}</p>
                        </div>
                      )}

                      {/* Engagement Tips */}
                      {exercise.engagement_tips && (
                        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg">
                          <h5 className="text-xs font-black uppercase text-amber-700 tracking-widest mb-2">
                            💪 Muscle Engagement
                          </h5>
                          <p className="text-sm text-amber-800 font-semibold">{exercise.engagement_tips}</p>
                        </div>
                      )}

                      {/* Progression Strategy */}
                      {exercise.progression_strategy && (
                        <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-lg">
                          <h5 className="text-xs font-black uppercase text-purple-700 tracking-widest mb-2">
                            📈 Progressive Overload
                          </h5>
                          <p className="text-sm text-purple-800 font-semibold">{exercise.progression_strategy}</p>
                        </div>
                      )}

                      {/* Alternative */}
                      {exercise.alternative && (
                        <div className="bg-slate-100 border-l-4 border-slate-400 p-4 rounded-lg">
                          <h5 className="text-xs font-black uppercase text-slate-700 tracking-widest mb-2">
                            ↔️ Alternative Exercise
                          </h5>
                          <p className="text-sm text-slate-800 font-semibold">{exercise.alternative}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 p-6 rounded-2xl">
                  <h4 className="font-black text-slate-800 mb-4">Workout Parameters</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="font-bold text-slate-600">Goal:</span>
                      <span className="font-black text-slate-800 capitalize">{workout.goal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold text-slate-600">Location:</span>
                      <span className="font-black text-slate-800 capitalize">{workout.environment}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold text-slate-600">Equipment:</span>
                      <span className="font-black text-slate-800 capitalize">{workout.equipment}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold text-slate-600">Duration:</span>
                      <span className="font-black text-slate-800">{workout.totalDuration} minutes</span>
                    </div>
                  </div>
                </div>

                {workout.userInfo && (
                  <div className="bg-emerald-50 p-6 rounded-2xl border-2 border-emerald-200">
                    <h4 className="font-black text-emerald-800 mb-4">Your Profile</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="font-bold text-emerald-700">Age:</span>
                        <span className="font-black text-emerald-800">{workout.userInfo.age} years</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-bold text-emerald-700">BMI:</span>
                        <span className="font-black text-emerald-800">{workout.userInfo.bmi}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-bold text-emerald-700">Fitness Level:</span>
                        <span className="font-black text-emerald-800">{workout.fitnessLevel || 'Intermediate'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {workout.advancedFeatures && (
                <div className="bg-purple-50 border-2 border-purple-200 p-6 rounded-2xl">
                  <h4 className="font-black text-purple-800 mb-4">📊 Advanced Programming</h4>
                  <div className="space-y-4">
                    {workout.advancedFeatures.progressiveOverload && (
                      <div>
                        <p className="font-bold text-purple-700">Progressive Overload</p>
                        <p className="text-sm text-purple-600">{workout.advancedFeatures.progressiveOverload}</p>
                      </div>
                    )}
                    {workout.advancedFeatures.periodization && (
                      <div>
                        <p className="font-bold text-purple-700">Periodization</p>
                        <p className="text-sm text-purple-600">{workout.advancedFeatures.periodization}</p>
                      </div>
                    )}
                    {workout.advancedFeatures.muscleRecovery && (
                      <div>
                        <p className="font-bold text-purple-700">Muscle Recovery</p>
                        <p className="text-sm text-purple-600">{workout.advancedFeatures.muscleRecovery}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tips Tab */}
          {activeTab === 'tips' && (
            <div className="p-8 space-y-4">
              {workout.tips && Object.entries(workout.tips).map(([key, value]) => (
                <div
                  key={key}
                  className="bg-gradient-to-r from-slate-50 to-white border-2 border-slate-200 rounded-2xl p-6 hover:border-emerald-300 transition-all"
                >
                  <h4 className="font-black text-slate-800 mb-2 capitalize text-lg">
                    {key === 'warmup' && '🔥'} {key === 'cooldown' && '❄️'} {key === 'progression' && '📈'} {key === 'recovery' && '😴'} {key === 'breathing' && '🫁'} {key === 'nutrition' && '🍎'} {key === 'safety' && '⚠️'} {key === 'modifications' && '🔄'} {key}
                  </h4>
                  <p className="text-slate-700 font-semibold leading-relaxed">{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-slate-50 p-6 flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-4 px-6 border-2 border-slate-300 rounded-2xl font-black text-slate-800 hover:bg-slate-100 transition-all"
          >
            Close
          </button>
          {onStart && (
            <button
              onClick={onStart}
              className="flex-1 py-4 px-6 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black transition-all shadow-lg"
            >
              ▶️ Start Workout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
