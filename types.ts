
export interface User {
  user_id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  success: boolean;
  user_id?: string;
  email?: string;
  full_name?: string;
  token?: string;
  message: string;
}

export interface PersonalInfo {
  age: number;
  gender: 'male' | 'female' | 'other';
  blood_type?: string;
  height_cm?: number;
  weight_kg?: number;
  health_goal?: 'weight_loss' | 'muscle_gain' | 'maintenance' | 'stress_reduction' | 'energy_boost';
}

export interface MedicalHistory {
  chronic_conditions: string[];
  allergies: string[];
  current_medications: string[];
  past_surgeries: string[];
  family_history: string[];
}

export interface DailyRoutine {
  wake_up_time?: string;
  sleep_time?: string;
  meal_times?: { breakfast?: string; lunch?: string; dinner?: string };
  work_schedule?: string;
  exercise_routine?: string;
  screen_time_hours?: number;
  water_intake_goal: number;
}

export interface LifestyleData {
  smoking?: 'never' | 'former' | 'current';
  alcohol?: 'none' | 'occasional' | 'regular';
  exercise_frequency?: 'never' | '1-2/week' | '3-4/week' | '5+/week';
  diet_type?: string;
  meal_preference: 'veg' | 'non-veg' | 'vegan' | 'pescatarian' | 'keto';
  workout_location: 'indoor' | 'outdoor' | 'nature';
  available_equipment: string;
}

export interface LifestyleLog {
  date: string;
  sleep_hours: number;
  exercise_minutes: number;
  mood: number; // 1-10
  stress_level: number; // 1-10
  logged_at: string;
}

export interface MoodLog {
  mood_id: string;
  date: string;
  time: string;
  mood_rating: number;
  emotions: string[];
  triggers: string;
  notes: string;
}

export interface AssessmentResult {
  assessment_id: string;
  assessment_type: 'PHQ-9' | 'GAD-7' | 'PSS' | 'Custom';
  assessment_date: string;
  scores: { total_score: number; severity: string };
  notes?: string;
}

export interface TherapySessionAnalysis {
  session_id: string;
  session_date: string;
  session_time: string;
  duration_minutes: number;
  conversation: { role: string; content: string }[];
  summary: string;
  key_topics: string[];
  mood_before: number;
  mood_after: number;
  ai_analysis: string;
  recommendations: string[];
}

export interface MealLog {
  meal_id: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  description: string;
  calories: number;
  date: string;
  portion?: number;
  unit?: string;
  time_logged?: string;
  intent?: 'energy' | 'recovery' | 'focus' | 'social';
}

export interface MealPreferences {
  diet_type?: 'veg' | 'non-veg' | 'vegan' | 'keto' | 'paleo' | 'pescatarian';
  preferred_cuisines?: string[];
  disliked_cuisines?: string[];
  allergies?: string[];
  dislikes?: string[];
  favourite_ingredients?: string[];
  cooking_time_max_minutes?: number;
  preferred_cooking_methods?: string[];
  target_daily_calories?: number;
  macro_ratio?: {
    protein_percent: number;
    carbs_percent: number;
    fat_percent: number;
  };
  dislike_meal_repetition?: boolean;
  preferred_meal_times?: { breakfast?: string; lunch?: string; dinner?: string };
  budget_conscious?: boolean;
  spice_level?: 'mild' | 'medium' | 'hot' | 'very_hot';
}

export interface HealthDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: string;
  extractedText: string;
  mimeType: string;
  data: string; // base64
}

export interface Conversation {
  conversation_id: string;
  query: string;
  response: string;
  confidence: string;
  timestamp: string;
}

export interface Appointment {
  appointment_id: string;
  doctor: string;
  date: string;
  time: string;
  purpose: string;
  location?: string;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface CycleEntry {
  date: string;
  flow: 'none' | 'spotting' | 'light' | 'medium' | 'heavy';
  symptoms: string[];
  mood: string;
  intercourse: boolean;
  notes?: string;
  energy_level?: number; // 1-10
  sleep_hours?: number;
  sexual_desire?: 'low' | 'medium' | 'high';
  exercise_intensity?: 'none' | 'light' | 'moderate' | 'high';
  stress_level?: 'low' | 'medium' | 'high';
}

export interface WomensHealthData {
  last_cycle_start: string;
  cycle_length: number;
  period_length: number;
  history: CycleEntry[];
  pregnancy_mode?: boolean;
  pregnancy_start_date?: string;
  contraception_type?: 'none' | 'pill' | 'iud' | 'condom' | 'patch' | 'ring' | 'shot' | 'implant';
  contraception_start_date?: string;
  regular_cycle?: boolean;
  notifications_enabled?: boolean;
  partner_mode_enabled?: boolean;
  partner_email?: string;
}

export interface MarkerLog {
  date: string;
  energy_level: number;
  libido?: number;
  muscle_recovery: number;
}

export interface MensHealthData {
  testosterone_level: number;
  history: MarkerLog[];
}

export interface CustomHabit {
  id: string;
  name: string;
  icon: string;
}

export interface MentalHealthData {
  sleep_hours: number;
  stress_level: 'low' | 'moderate' | 'high';
  mood_score: number;
  daily_notes: string;
}

export interface LabMarker {
  id: string;
  name: string; // e.g., "Vitamin D", "HbA1c"
  value: number;
  unit: string;
  date: string;
  category: 'vitals' | 'blood' | 'hormones' | 'other';
}

export interface ProtocolSchedule {
  id: string;
  time: string;
  activity: string;
  category: 'supplement' | 'meal' | 'exercise' | 'recovery' | 'work';
  is_completed: boolean;
}

export interface UserProfile {
  user_id: string;
  email: string;
  full_name: string;
  personal_info: PersonalInfo;
  medical_history: MedicalHistory;
  lifestyle: LifestyleData;
  daily_routine: DailyRoutine;
  habits: {
    morning_routine: string[];
    evening_routine: string[];
    stress_management: string[];
    hobbies: string[];
  };
  tracking_preferences: {
    track_womens_health: boolean;
    track_mens_health: boolean;
    track_mental_health: boolean;
    track_workouts: boolean;
    track_habits: boolean;
  };
  nutrition_data?: {
    daily_calorie_target: number;
    meal_plan?: string;
    grocery_list?: string[];
  };
  womens_health_data?: WomensHealthData;
  mens_health_data?: MensHealthData;
  mental_health_data?: MentalHealthData;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  goal_id: string;
  title: string;
  category: 'health' | 'fitness' | 'mental_health' | 'lifestyle';
  description: string;
  target_value: number;
  target_unit: string;
  deadline?: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  status: 'active' | 'completed';
  current_progress: number;
  progress_percentage: number;
}

export interface WaterLog {
  date: string;
  total_ml: number;
  target_ml: number;
  entries: { time: string; amount_ml: number }[];
  glasses_8oz: number;
}

export interface WorkoutLog {
  workout_id: string;
  workout_date: string;
  workout_type: string;
  duration_minutes: number;
  intensity: 'low' | 'moderate' | 'high';
  calories_burned?: number;
  notes?: string;
  exercises?: string[];
}

export interface Medication {
  medication_id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date?: string;
  notes?: string;
  is_active: boolean;
}

export interface MedicationDose {
  dose_id: string;
  medication_id: string;
  date: string;
  time: string;
  taken: boolean;
}

export interface RiskFactor {
  factor: string;
  severity: 'high' | 'moderate' | 'low';
  current_value?: string;
  target_value?: string;
  description?: string;
}

export interface HealthAnalytics {
  healthScore: number;
  summary: string;
  metrics: {
    category: string;
    score: number;
    status: 'optimal' | 'improving' | 'attention';
    history: number[];
  }[];
  chartData: {
    day: string;
    predictedScore: number;
  }[];
  futurePredictions: {
    trend: 'improving' | 'declining' | 'stable';
    riskAlerts: string[];
    predictionText: string;
  };
  riskAnalysis?: {
    overall_risk: 'HIGH' | 'MODERATE' | 'LOW';
    priority: string;
    factors: RiskFactor[];
    ai_insights: string;
    alerts: string[];
    recommendations: string[];
    predictions: string[];
  };
}

export interface QueryResponse {
  query: string;
  answer: string;
  confidence: string;
  timestamp: string;
}
