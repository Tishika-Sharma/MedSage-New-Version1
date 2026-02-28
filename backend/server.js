import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'medsage_secret_key_12345';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medsage';
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral';
const AI_PROVIDER = process.env.AI_PROVIDER || 'ollama';

let OLLAMA_AVAILABLE = false;
let AI_ENABLED = process.env.AI_ENABLED !== 'false'; // Enabled by default unless explicitly disabled

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ===== AI HELPER FUNCTIONS =====

const checkOllamaHealth = async () => {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    if (response.ok) {
      OLLAMA_AVAILABLE = true;
      return true;
    }
  } catch (e) {
    OLLAMA_AVAILABLE = false;
    return false;
  }
};

const getAIResponse = async (query, systemPrompt = 'You are Luna, a friendly health buddy. Help the user with health advice in simple, friendly language.') => {
  if (OLLAMA_AVAILABLE && AI_ENABLED) {
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          prompt: `System: ${systemPrompt}\n\nUser: ${query}\n\nAssistant:`,
          stream: false,
          temperature: 0.7
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.response) {
          return data.response.trim().replace(/^Assistant:\s*/i, '').trim();
        }
      }
    } catch (error) {
      console.error('Ollama Error:', error.message);
    }
  }

  return getDefaultAIResponse(query, systemPrompt);
};

// ===== ENHANCED AI INSIGHTS WITH FULL CONTEXT =====

const generateHealthInsights = async (userId) => {
  try {
    const profile = await Profile.findOne({ user_id: userId });
    if (!profile) return null;

    // Build comprehensive health context
    const healthHistory = profile.womens_health_data?.history || [];
    const recentEntries = healthHistory.slice(-30); // Last 30 entries
    
    // Calculate metrics
    const avgSleep = recentEntries.length > 0 
      ? (recentEntries.reduce((sum, e) => sum + (e.sleep_hours || 0), 0) / recentEntries.length).toFixed(1)
      : 'N/A';
    const avgEnergy = recentEntries.length > 0 
      ? Math.round(recentEntries.reduce((sum, e) => sum + (e.energy_level || 0), 0) / recentEntries.length)
      : 'N/A';
    const avgStress = recentEntries.filter(e => e.stress_level === 'low').length > 0
      ? ((recentEntries.filter(e => e.stress_level === 'low').length / recentEntries.length) * 100).toFixed(0)
      : '0';

    let heightM = (profile.personal_info?.height_cm || 170) / 100;
    const bmi = (profile.personal_info?.weight_kg || 70) / (heightM * heightM);

    let contextPrompt = `Analyze this user's health profile and provide personalized insights:

NAME: ${profile.full_name}
AGE: ${profile.personal_info?.age || 'Unknown'}
GENDER: ${profile.personal_info?.gender || 'Not specified'}
HEIGHT: ${profile.personal_info?.height_cm || 'Unknown'} cm
WEIGHT: ${profile.personal_info?.weight_kg || 'Unknown'} kg
BMI: ${bmi.toFixed(1)} (${bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'})
BLOOD TYPE: ${profile.personal_info?.blood_type || 'Unknown'}
HEALTH GOAL: ${profile.personal_info?.health_goal || 'Wellness'}

MEDICAL HISTORY:
- Chronic Conditions: ${profile.medical_history?.chronic_conditions?.join(', ') || 'None'}
- Allergies: ${profile.medical_history?.allergies?.join(', ') || 'None'}
- Current Medications: ${profile.medical_history?.current_medications?.join(', ') || 'None'}
- Family History: ${profile.medical_history?.family_history?.join(', ') || 'Not specified'}

LIFESTYLE:
- Diet Type: ${profile.lifestyle?.diet_type || 'Balanced'}
- Exercise Frequency: ${profile.lifestyle?.exercise_frequency || 'Unknown'}
- Smoking: ${profile.lifestyle?.smoking || 'Never'}
- Alcohol: ${profile.lifestyle?.alcohol || 'Occasional'}

RECENT HEALTH METRICS (Last 30 entries):
- Average Sleep: ${avgSleep} hours
- Average Energy Level: ${avgEnergy}/10
- Stress Management: ${avgStress}% low-stress days
${profile.personal_info?.gender === 'female' ? `- Cycle Length: ${profile.womens_health_data?.cycle_length || 28} days` : ''}

Based on this information, provide:
1. Overall health assessment
2. Top 3 areas for improvement
3. Personalized wellness recommendations
4. Predicted health trends for next 30 days
5. Specific action items this week

Be specific, actionable, and encouraging.`;

    const insights = await getAIResponse('Provide insights', contextPrompt);
    return insights;
  } catch (error) {
    console.error('Health insights error:', error);
    return null;
  }
};

// Cycle predictions for female users
const generateCyclePredictions = async (userId) => {
  try {
    const profile = await Profile.findOne({ user_id: userId });
    if (!profile || profile.personal_info?.gender !== 'female') return null;

    const womensData = profile.womens_health_data;
    const history = womensData?.history || [];
    
    // Analyze last 3 cycles
    const recentHistory = history.slice(-90); // ~3 cycles
    const symptomPatterns = {};
    const moodPatterns = {};
    let highPainDays = 0;

    recentHistory.forEach(entry => {
      entry.symptoms?.forEach(s => {
        symptomPatterns[s] = (symptomPatterns[s] || 0) + 1;
      });
      if (entry.mood) {
        moodPatterns[entry.mood] = (moodPatterns[entry.mood] || 0) + 1;
      }
      if (entry.period_pain > 6) highPainDays++;
    });

    let predictionPrompt = `Analyze this female user's menstrual cycle data and provide predictions:

CYCLE DATA:
- Current Cycle Length: ${womensData?.cycle_length || 28} days
- Average Period Length: ${womensData?.period_length || 5} days
- Last Cycle Start: ${womensData?.last_cycle_start}

SYMPTOM PATTERNS (Last 90 days):
${Object.entries(symptomPatterns).map(([symptom, count]) => `- ${symptom}: ${count} times`).join('\n') || 'No patterns yet'}

MOOD PATTERNS (Last 90 days):
${Object.entries(moodPatterns).map(([mood, count]) => `- ${mood}: ${count} times`).join('\n') || 'No patterns yet'}

PAIN DATA:
- Days with high pain (>6/10): ${highPainDays}
- Total logged days: ${recentHistory.length}

Provide:
1. Predicted next period start date
2. Expected cycle phase and timing for this month
3. Anticipated symptom patterns based on history
4. Personalized recommendations for each cycle phase
5. When to seek medical advice if symptoms worsen`;

    const predictions = await getAIResponse('Cycle predictions', predictionPrompt);
    return predictions;
  } catch (error) {
    console.error('Cycle predictions error:', error);
    return null;
  }
};

// Personalized recommendations based on data and goals
const generatePersonalizedRecommendations = async (userId, category) => {
  try {
    const profile = await Profile.findOne({ user_id: userId });
    if (!profile) return null;

    const history = profile.womens_health_data?.history || [];
    const recentEntries = history.slice(-14);

    let prompt = '';
    if (category === 'workout') {
      const lowEnergyDays = recentEntries.filter(e => e.energy_level < 4).length;
      const exercises = profile.lifestyle?.exercise_frequency;
      
      prompt = `Create a personalized workout plan for:
Name: ${profile.full_name}
Age: ${profile.personal_info?.age}
Weight: ${profile.personal_info?.weight_kg} kg
Height: ${profile.personal_info?.height_cm} cm
Health Goal: ${profile.personal_info?.health_goal}
Exercise Frequency: ${exercises}
Low Energy Days (Last 14): ${lowEnergyDays}
${profile.personal_info?.gender === 'female' && profile.womens_health_data ? `Cycle Phase: ${new Date(profile.womens_health_data.last_cycle_start).toLocaleDateString()}
Cycle Length: ${profile.womens_health_data.cycle_length} days` : ''}

Provide a week-long workout plan that:
1. Matches their fitness level and goal
2. Accounts for energy levels and mood
3. Is sustainable and enjoyable
4. Includes warm-up, main workout, and cool-down
5. Has rest day recommendations`;

    } else if (category === 'nutrition') {
      const dietType = profile.lifestyle?.diet_type;
      const allergies = profile.medical_history?.allergies?.join(', ') || 'None';
      
      prompt = `Create a personalized nutrition plan for:
Name: ${profile.full_name}
Diet Type: ${dietType}
Allergies: ${allergies}
Health Goal: ${profile.personal_info?.health_goal}
BMI: ${(profile.personal_info?.weight_kg / ((profile.personal_info?.height_cm / 100) ** 2)).toFixed(1)}
Current Medications: ${profile.medical_history?.current_medications?.join(', ') || 'None'}

Provide:
1. Daily calorie target based on goal
2. Macro nutrient breakdown
3. 3 sample daily meal plans
4. Foods to emphasize for their health goal
5. Foods to avoid based on allergies and conditions`;

    } else if (category === 'sleep') {
      const avgSleep = profile.womens_health_data?.history 
        ? (history.slice(-14).reduce((sum, e) => sum + (e.sleep_hours || 0), 0) / Math.max(1, history.slice(-14).length)).toFixed(1)
        : 'Unknown';
      
      prompt = `Improve sleep for this user:
Name: ${profile.full_name}
Current Average Sleep: ${avgSleep} hours
Target Sleep: 7-9 hours
Wake Time: ${profile.daily_routine?.wake_up_time}
Sleep Time: ${profile.daily_routine?.sleep_time}

Provide:
1. Sleep hygiene recommendations
2. Pre-sleep routine (30 minutes before bed)
3. Environmental adjustments
4. Foods/drinks to avoid before bed
5. Best times for exercise to improve sleep`;
    }

    const recommendations = await getAIResponse('Recommendations', prompt);
    return recommendations;
  } catch (error) {
    console.error('Recommendations error:', error);
    return null;
  }
};

const getDefaultAIResponse = (query) => {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('water') || lowerQuery.includes('hydration')) {
    return `Great job staying hydrated! Try to drink water consistently throughout the day. A good target is 8 glasses or about 2 liters daily.`;
  }
  if (lowerQuery.includes('meal') || lowerQuery.includes('food') || lowerQuery.includes('nutrition')) {
    return `Healthy eating starts with balance! Include lean proteins, plenty of vegetables, whole grains, and healthy fats in your meals.`;
  }
  if (lowerQuery.includes('exercise') || lowerQuery.includes('workout') || lowerQuery.includes('fitness')) {
    return `Physical activity is amazing for your health! Aim for at least 150 minutes of moderate exercise per week.`;
  }
  if (lowerQuery.includes('stress') || lowerQuery.includes('anxiety') || lowerQuery.includes('mindset')) {
    return `Taking care of your mental health is just as important as physical health. Try meditation, deep breathing, or journaling.`;
  }
  if (lowerQuery.includes('sleep') || lowerQuery.includes('rest')) {
    return `Quality sleep is crucial for health! Aim for 7-9 hours nightly.`;
  }

  return `Thanks for sharing! I'm here to help you feel your best. Keep listening to your body and stay consistent with healthy habits.`;
};

// Check Ollama availability on startup
await checkOllamaHealth();

// Enable AI modules regardless of Ollama availability
AI_ENABLED = true;

if (OLLAMA_AVAILABLE) {
  console.log('✅ Ollama detected - Using Ollama for AI');
  console.log(`   Model: ${OLLAMA_MODEL}`);
} else {
  console.log('⚠️  Ollama not found - Using mock responses for AI');
}

console.log('✅ All AI-controlled modules ENABLED');

// Connect to MongoDB
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('✅ Connected to MongoDB');
}).catch((err) => {
  console.error('❌ MongoDB connection error:', err);
});

// ===== SCHEMAS =====

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  full_name: { type: String, required: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const profileSchema = new mongoose.Schema({
  user_id: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  full_name: String,
  personal_info: {
    age: Number,
    gender: String,
    blood_type: String,
    height_cm: Number,
    weight_kg: Number,
    health_goal: String
  },
  medical_history: {
    chronic_conditions: [String],
    allergies: [String],
    current_medications: [String],
    past_surgeries: [String],
    family_history: [String]
  },
  lifestyle: {
    smoking: String,
    alcohol: String,
    exercise_frequency: String,
    diet_type: String,
    meal_preference: String,
    workout_location: String,
    available_equipment: String
  },
  daily_routine: {
    wake_up_time: String,
    sleep_time: String,
    water_intake_goal: Number
  },
  habits: {
    morning_routine: [String],
    evening_routine: [String],
    stress_management: [String],
    hobbies: [String]
  },
  tracking_preferences: {
    track_womens_health: Boolean,
    track_mens_health: Boolean,
    track_mental_health: Boolean,
    track_workouts: Boolean,
    track_habits: Boolean
  },
  womens_health_data: {
    last_cycle_start: String,
    cycle_length: Number,
    cycle_logs: [{
      date: String,
      flow: String,
      mood: [String],
      symptoms: [String],
      cervical_mucus: String,
      sexual_health: [String],
      energy: Number,
      sleep: Number,
      stress: Number,
      exercise_intensity: String,
      sexual_desire: Number
    }]
  },
  mens_health_data: {
    testosterone_level: Number
  },
  mental_health_data: {
    anxiety_level: [{ date: String, level: Number }],
    depression_level: [{ date: String, level: Number }],
    stress_levels: [{ date: String, level: Number }]
  },
  // ===== AI INSIGHTS & PREDICTIONS =====
  last_health_insights: {
    content: String,
    generated_at: { type: Date, default: null }
  },
  health_predictions: {
    content: String,
    generated_at: { type: Date, default: null },
    prediction_type: String // 'cycle', 'health', 'fitness', etc.
  },
  workout_plan: {
    content: String,
    generated_at: { type: Date, default: null }
  },
  nutrition_plan: {
    content: String,
    generated_at: { type: Date, default: null }
  },
  sleep_plan: {
    content: String,
    generated_at: { type: Date, default: null }
  },
  ai_consultation_history: [{
    query: String,
    response: String,
    type: String, // 'general', 'nutrition', 'fitness', 'mental'
    created_at: { type: Date, default: Date.now }
  }],
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const waterSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  date: { type: String, required: true },
  total_ml: Number,
  target_ml: { type: Number, default: 2000 },
  entries: [{ timestamp: Date, amount: Number }],
  created_at: { type: Date, default: Date.now }
});

// Enhanced Meal Preferences Schema
const mealPreferencesSchema = new mongoose.Schema({
  user_id: { type: String, required: true, unique: true },
  // Basic preferences
  diet_type: { type: String, enum: ['veg', 'non-veg', 'vegan', 'keto', 'paleo', 'pescatarian'], default: 'veg' },
  
  // Cuisine preferences
  preferred_cuisines: [String], // e.g., ['Indian', 'Mediterranean', 'Asian', 'Italian']
  disliked_cuisines: [String],
  
  // Ingredient-level preferences
  allergies: [String],
  dislikes: [String],
  favourite_ingredients: [String],
  
  // Cooking preferences
  cooking_time_max_minutes: { type: Number, default: 30 },
  preferred_cooking_methods: [String], // e.g., ['grilled', 'baked', 'steamed', 'raw']
  
  // Nutritional goals
  target_daily_calories: { type: Number, default: 2000 },
  macro_ratio: {
    protein_percent: { type: Number, default: 30 }, // 30% of calories from protein
    carbs_percent: { type: Number, default: 45 },
    fat_percent: { type: Number, default: 25 }
  },
  
  // Meal diversity
  dislike_meal_repetition: { type: Boolean, default: true },
  preferred_meal_times: { breakfast: String, lunch: String, dinner: String },
  
  // Budget
  budget_conscious: { type: Boolean, default: false },
  
  // Taste preferences
  spice_level: { type: String, enum: ['mild', 'medium', 'hot', 'very_hot'], default: 'medium' },
  
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const mealSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  name: String,
  calories: Number,
  protein: Number,
  carbs: Number,
  fat: Number,
  date: String,
  time: String,
  cuisine: String, // Track which cuisine
  created_at: { type: Date, default: Date.now }
});

const medicationSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  name: String,
  dosage: String,
  frequency: String,
  start_date: String,
  end_date: String,
  notes: String,
  created_at: { type: Date, default: Date.now }
});

const workoutSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  name: String,
  duration_minutes: Number,
  calories_burned: Number,
  intensity: String,
  date: String,
  time: String,
  created_at: { type: Date, default: Date.now }
});

const appointmentSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  title: String,
  date: String,
  time: String,
  doctor: String,
  location: String,
  notes: String,
  created_at: { type: Date, default: Date.now }
});

const goalSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  title: String,
  description: String,
  category: String,
  target_date: String,
  progress: { type: Number, default: 0 },
  status: { type: String, default: 'active' },
  created_at: { type: Date, default: Date.now }
});

const documentSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  name: String,
  mimeType: String,
  size: Number,
  data: String,
  created_at: { type: Date, default: Date.now }
});

const habitSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  habit: String,
  date: String,
  created_at: { type: Date, default: Date.now }
});

const conversationSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  query: String,
  response: String,
  type: String,
  created_at: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Profile = mongoose.model('Profile', profileSchema);
const Water = mongoose.model('Water', waterSchema);
const Meal = mongoose.model('Meal', mealSchema);
const MealPreferences = mongoose.model('MealPreferences', mealPreferencesSchema);
const Medication = mongoose.model('Medication', medicationSchema);
const Workout = mongoose.model('Workout', workoutSchema);
const Appointment = mongoose.model('Appointment', appointmentSchema);
const Goal = mongoose.model('Goal', goalSchema);
const Document = mongoose.model('Document', documentSchema);
const Habit = mongoose.model('Habit', habitSchema);
const Conversation = mongoose.model('Conversation', conversationSchema);

// ===== HELPERS =====

const generateToken = (userId, email) => {
  return jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '30d' });
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  req.userId = decoded.userId;
  req.userEmail = decoded.email;
  next();
};

// ===== ROUTES =====

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, full_name, ...formData } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      full_name
    });

    // Structure profile data to match schema
    const profileData = {
      user_id: user._id.toString(),
      email: user.email,
      full_name: user.full_name,
      personal_info: {
        age: formData.age,
        gender: formData.gender,
        blood_type: formData.blood_type,
        height_cm: formData.height_cm,
        weight_kg: formData.weight_kg,
        health_goal: formData.health_goal
      },
      medical_history: {
        chronic_conditions: formData.chronic_conditions || [],
        allergies: formData.allergies || [],
        current_medications: [],
        past_surgeries: [],
        family_history: []
      },
      lifestyle: {
        smoking: formData.smoking,
        alcohol: formData.alcohol,
        exercise_frequency: formData.exercise_frequency,
        diet_type: formData.diet_type,
        meal_preference: formData.meal_preference,
        workout_location: formData.workout_location,
        available_equipment: formData.available_equipment
      },
      daily_routine: {
        wake_up_time: formData.wake_up_time,
        sleep_time: formData.sleep_time,
        water_intake_goal: 2000
      },
      habits: {
        morning_routine: [],
        evening_routine: [],
        stress_management: [],
        hobbies: []
      },
      tracking_preferences: {
        track_womens_health: formData.gender === 'female',
        track_mens_health: formData.gender === 'male',
        track_mental_health: true,
        track_workouts: true,
        track_habits: true
      },
      womens_health_data: {
        last_cycle_start: '',
        cycle_length: 28,
        cycle_logs: []
      },
      mens_health_data: {
        testosterone_level: null
      },
      mental_health_data: {
        anxiety_level: [],
        depression_level: [],
        stress_levels: []
      }
    };

    const profile = await Profile.create(profileData);

    const token = generateToken(user._id.toString(), user.email);

    res.status(201).json({
      success: true,
      message: 'Signup successful',
      token,
      user_id: user._id.toString(),
      email: user.email,
      full_name: user.full_name
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: error.message || 'Signup failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isValidPassword = await bcryptjs.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id.toString(), user.email);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user_id: user._id.toString(),
      email: user.email,
      full_name: user.full_name
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: error.message || 'Login failed' });
  }
});

// Profile Routes
app.get('/api/profile', authMiddleware, async (req, res) => {
  try {
    let profile = await Profile.findOne({ user_id: req.userId });
    
    // If no profile exists, create a default one
    if (!profile) {
      console.log(`Creating default profile for user: ${req.userId}`);
      const user = await User.findById(req.userId);
      const defaultProfile = {
        user_id: req.userId,
        email: user?.email || '',
        full_name: user?.full_name || 'User',
        personal_info: {
          age: 25,
          gender: 'other',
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
          track_womens_health: false,
          track_mens_health: false,
          track_mental_health: true,
          track_workouts: true,
          track_habits: true
        },
        womens_health_data: {
          last_cycle_start: '',
          cycle_length: 28,
          cycle_logs: []
        },
        mens_health_data: {
          testosterone_level: null
        },
        mental_health_data: {
          anxiety_level: [],
          depression_level: [],
          stress_levels: []
        }
      };
      
      profile = await Profile.create(defaultProfile);
      console.log(`Default profile created for user: ${req.userId}`);
    }
    
    res.json({ success: true, profile });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/profile', authMiddleware, async (req, res) => {
  try {
    const profile = await Profile.findOneAndUpdate(
      { user_id: req.userId },
      { ...req.body, updated_at: new Date() },
      { new: true }
    );
    res.json({ success: true, profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Water Routes
app.post('/api/water', authMiddleware, async (req, res) => {
  try {
    const { amount } = req.body;
    const date = new Date().toISOString().split('T')[0];

    let waterLog = await Water.findOne({ user_id: req.userId, date });
    if (!waterLog) {
      waterLog = await Water.create({
        user_id: req.userId,
        date,
        total_ml: amount,
        entries: [{ timestamp: new Date(), amount }]
      });
    } else {
      waterLog.total_ml += amount;
      waterLog.entries.push({ timestamp: new Date(), amount });
      await waterLog.save();
    }

    res.json({ success: true, log: waterLog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/water', authMiddleware, async (req, res) => {
  try {
    const date = new Date().toISOString().split('T')[0];
    const log = await Water.findOne({ user_id: req.userId, date });
    res.json({ success: true, log: log || { total_ml: 0, target_ml: 2000, entries: [] } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Meal Routes
app.post('/api/meals', authMiddleware, async (req, res) => {
  try {
    const meal = await Meal.create({ user_id: req.userId, ...req.body });
    res.status(201).json({ success: true, meal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/meals', authMiddleware, async (req, res) => {
  try {
    const date = new Date().toISOString().split('T')[0];
    const meals = await Meal.find({ user_id: req.userId, date });
    res.json({ success: true, meals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Meal Preferences Routes
app.post('/api/meal-preferences', authMiddleware, async (req, res) => {
  try {
    const existingPrefs = await MealPreferences.findOne({ user_id: req.userId });
    let prefs;
    
    if (existingPrefs) {
      Object.assign(existingPrefs, req.body);
      existingPrefs.updated_at = new Date();
      prefs = await existingPrefs.save();
    } else {
      prefs = await MealPreferences.create({ user_id: req.userId, ...req.body });
    }
    
    res.json({ success: true, preferences: prefs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/meal-preferences', authMiddleware, async (req, res) => {
  try {
    let prefs = await MealPreferences.findOne({ user_id: req.userId });
    
    if (!prefs) {
      // Create default preferences if none exist
      prefs = await MealPreferences.create({ user_id: req.userId });
    }
    
    res.json({ success: true, preferences: prefs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/meals/plan', authMiddleware, async (req, res) => {
  try {
    const { context, preferences, ingredients, dietType } = req.body;
    const userQuery = context || 'Generate healthy meal recommendations';    
    
    // Fetch user's meal preferences for personalization
    let userPrefs = await MealPreferences.findOne({ user_id: req.userId });
    if (!userPrefs) {
      userPrefs = await MealPreferences.create({ user_id: req.userId });
    }
    
    // Fetch recent meal history to avoid repetition
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentMeals = await Meal.find({
      user_id: req.userId,
      created_at: { $gte: sevenDaysAgo }
    }).select('name').lean();
    const recentMealNames = recentMeals.map(m => m.name.toLowerCase());
    
    // Build comprehensive system prompt based on user preferences
    let systemPrompt = `You are an expert nutritionist and dietitian creating personalized meal recommendations.

CORE REQUIREMENTS:
- Generate exactly 3 diverse, healthy meal suggestions
- Format EXACTLY like this for EACH meal on a new line:
  Meal Name | Calories | Protein(g) | Carbs(g) | Fat(g) | Type(breakfast/lunch/dinner)

Example format:
Grilled Chicken Breast with Quinoa & Roasted Vegetables | 420 | 38 | 42 | 8 | lunch
Buddha Bowl with Chickpeas & Tahini Dressing | 380 | 16 | 50 | 12 | lunch
Greek Yogurt Parfait with Granola & Berries | 280 | 15 | 35 | 6 | breakfast

PERSONALIZATION RULES:`;

    // Diet type constraint
    const finalDietType = dietType || userPrefs.diet_type;
    systemPrompt += `\n1. Diet Type: ALL meals MUST be strictly ${finalDietType} friendly.`;

    // Allergies & dislikes
    if (userPrefs.allergies && userPrefs.allergies.length > 0) {
      systemPrompt += `\n2. ALLERGIES (CRITICAL - NEVER include these): ${userPrefs.allergies.join(', ')}`;
    }
    
    if (userPrefs.dislikes && userPrefs.dislikes.length > 0) {
      systemPrompt += `\n3. Disliked ingredients to AVOID: ${userPrefs.dislikes.join(', ')}`;
    }

    // Cuisine preferences
    if (userPrefs.preferred_cuisines && userPrefs.preferred_cuisines.length > 0) {
      systemPrompt += `\n4. Preferred cuisines (prioritize these): ${userPrefs.preferred_cuisines.join(', ')}`;
    }
    
    if (userPrefs.disliked_cuisines && userPrefs.disliked_cuisines.length > 0) {
      systemPrompt += `\n5. Disliked cuisines (avoid): ${userPrefs.disliked_cuisines.join(', ')}`;
    }

    // Favorite ingredients
    if (userPrefs.favourite_ingredients && userPrefs.favourite_ingredients.length > 0) {
      systemPrompt += `\n6. Try incorporating favorite ingredients: ${userPrefs.favourite_ingredients.join(', ')}`;
    }

    // Available ingredients
    if (ingredients && ingredients.length > 0) {
      const ingredientsList = Array.isArray(ingredients) ? ingredients.join(', ') : ingredients;
      systemPrompt += `\n7. Available ingredients: ${ingredientsList}. Prioritize using these.`;
    }

    // Cooking preferences
    if (userPrefs.preferred_cooking_methods && userPrefs.preferred_cooking_methods.length > 0) {
      systemPrompt += `\n8. Preferred cooking methods: ${userPrefs.preferred_cooking_methods.join(', ')}`;
    }
    
    if (userPrefs.cooking_time_max_minutes) {
      systemPrompt += `\n9. Cooking time should not exceed ${userPrefs.cooking_time_max_minutes} minutes`;
    }

    // Spice level
    if (userPrefs.spice_level) {
      const spiceDescriptions = {
        'mild': 'no spice/mild flavoring',
        'medium': 'moderate spice level',
        'hot': 'spicy',
        'very_hot': 'very spicy'
      };
      systemPrompt += `\n10. Spice level: ${spiceDescriptions[userPrefs.spice_level] || 'moderate'}`;
    }

    // Macro targets
    if (userPrefs.macro_ratio) {
      systemPrompt += `\n11. Target macronutrient distribution: ${userPrefs.macro_ratio.protein_percent}% protein, ${userPrefs.macro_ratio.carbs_percent}% carbs, ${userPrefs.macro_ratio.fat_percent}% fat`;
    }

    // Avoid repetition
    if (userPrefs.dislike_meal_repetition && recentMealNames.length > 0) {
      systemPrompt += `\n12. AVOID these meals from the past week: ${recentMealNames.join(', ')}`;
    }

    // User's custom request
    if (preferences) {
      systemPrompt += `\n13. User preferences: ${preferences}`;
    }

    systemPrompt += `\n\nSTRICT OUTPUT: Provide ONLY 3 meals in the exact format specified. No explanations, no numbering, no extra text. Each meal must be different and diverse.`;
    
    const response = await getAIResponse(userQuery, systemPrompt);
    let meals = [];
    
    // Log if using Ollama or fallback
    if (OLLAMA_AVAILABLE && AI_ENABLED) {
      console.log(`🍽️  Generating personalized meals via Ollama for ${finalDietType} diet`);
    } else {
      console.log(`🍽️  Using fallback meals for ${finalDietType} diet`);
    }
    
    // Parse Ollama response
    if (response && response.length > 20) {
      const lines = response.split('\n').filter(line => line.trim().length > 0);
      
      for (let line of lines) {
        if (line.includes('|') && meals.length < 3) {
          const parts = line.split('|').map(p => p.trim());
          
          if (parts.length >= 6) {
            const name = parts[0];
            const calories = parseInt(parts[1]) || 350;
            const protein = parseInt(parts[2]) || 20;
            const carbs = parseInt(parts[3]) || 30;
            const fat = parseInt(parts[4]) || 10;
            const type = parts[5].toLowerCase().includes('breakfast') ? 'breakfast' : 
                         parts[5].toLowerCase().includes('dinner') ? 'dinner' : 'lunch';
            
            // Validate meal (ensure it's not a template or placeholder)
            if (name.length > 5 && !name.toLowerCase().includes('meal') && 
                calories > 100 && calories < 1000 && protein > 5 && protein < 100) {
              meals.push({
                name: name.substring(0, 80),
                calories,
                kcal: calories,
                protein,
                carbs,
                fat,
                type
              });
            }
          }
        }
      }
    }
    
    // Diet-specific fallback meals if AI didn't generate valid meals
    const defaultMealsByDiet = {
      'veg': [
        { name: 'Paneer Tikka Masala with Rice', calories: 420, kcal: 420, protein: 18, carbs: 45, fat: 12, type: 'lunch' },
        { name: 'Vegetable Stir-Fry with Tofu', calories: 320, kcal: 320, protein: 20, carbs: 30, fat: 10, type: 'lunch' },
        { name: 'Lentil Soup with Whole Grain Bread', calories: 280, kcal: 280, protein: 15, carbs: 38, fat: 6, type: 'breakfast' }
      ],
      'non-veg': [
        { name: 'Grilled Chicken with Quinoa', calories: 420, kcal: 420, protein: 38, carbs: 42, fat: 8, type: 'lunch' },
        { name: 'Salmon with Vegetables', calories: 380, kcal: 380, protein: 38, carbs: 25, fat: 12, type: 'dinner' },
        { name: 'Beef Stir-Fry with Brown Rice', calories: 450, kcal: 450, protein: 35, carbs: 48, fat: 10, type: 'lunch' }
      ],
      'vegan': [
        { name: 'Buddha Bowl with Chickpeas', calories: 380, kcal: 380, protein: 16, carbs: 50, fat: 12, type: 'lunch' },
        { name: 'Quinoa & Black Bean Salad', calories: 350, kcal: 350, protein: 15, carbs: 48, fat: 10, type: 'lunch' },
        { name: 'Smoothie Bowl with Almond Milk', calories: 280, kcal: 280, protein: 10, carbs: 42, fat: 8, type: 'breakfast' }
      ],
      'keto': [
        { name: 'Ribeye Steak with Asparagus & Butter', calories: 520, kcal: 520, protein: 48, carbs: 8, fat: 32, type: 'lunch' },
        { name: 'Salmon with Hollandaise Sauce', calories: 480, kcal: 480, protein: 42, carbs: 5, fat: 35, type: 'dinner' },
        { name: 'Bacon & Eggs with Avocado', calories: 420, kcal: 420, protein: 32, carbs: 6, fat: 30, type: 'breakfast' }
      ],
      'paleo': [
        { name: 'Grilled Chicken Breast with Sweet Potato', calories: 380, kcal: 380, protein: 40, carbs: 28, fat: 10, type: 'lunch' },
        { name: 'Wild-Caught Salmon with Vegetables', calories: 420, kcal: 420, protein: 38, carbs: 20, fat: 18, type: 'dinner' },
        { name: 'Eggs with Berries and Almonds', calories: 320, kcal: 320, protein: 18, carbs: 22, fat: 18, type: 'breakfast' }
      ],
      'pescatarian': [
        { name: 'Tuna Poke Bowl with Rice', calories: 420, kcal: 420, protein: 35, carbs: 38, fat: 10, type: 'lunch' },
        { name: 'Shrimp Pasta Primavera', calories: 380, kcal: 380, protein: 28, carbs: 42, fat: 10, type: 'lunch' },
        { name: 'Baked Cod with Roasted Vegetables', calories: 340, kcal: 340, protein: 32, carbs: 30, fat: 8, type: 'dinner' }
      ]
    };
    
    const defaultMeals = defaultMealsByDiet[dietType] || defaultMealsByDiet['veg'];
    
    // Use AI-generated meals if valid, otherwise use defaults
    const finalMeals = meals.length >= 3 ? meals : defaultMeals;
    
    res.json({ success: true, meals: finalMeals });
  } catch (error) {
    console.error('Meal planning error:', error);
    
    // Error fallback with diet-aware meals
    const fallbackMealsByDiet = {
      'veg': [
        { name: 'Paneer Tikka Masala with Rice', calories: 420, kcal: 420, protein: 18, carbs: 45, fat: 12, type: 'lunch' },
        { name: 'Vegetable Stir-Fry with Tofu', calories: 320, kcal: 320, protein: 20, carbs: 30, fat: 10, type: 'lunch' },
        { name: 'Lentil Soup with Whole Grain Bread', calories: 280, kcal: 280, protein: 15, carbs: 38, fat: 6, type: 'breakfast' }
      ],
      'non-veg': [
        { name: 'Grilled Chicken Salad', calories: 380, kcal: 380, protein: 35, carbs: 18, fat: 16, type: 'lunch' },
        { name: 'Salmon with Vegetables', calories: 420, kcal: 420, protein: 40, carbs: 20, fat: 15, type: 'dinner' },
        { name: 'Beef Steak with Asparagus', calories: 450, kcal: 450, protein: 42, carbs: 12, fat: 20, type: 'lunch' }
      ],
      'vegan': [
        { name: 'Buddha Bowl with Chickpeas', calories: 380, kcal: 380, protein: 16, carbs: 50, fat: 12, type: 'lunch' },
        { name: 'Quinoa & Black Bean Salad', calories: 350, kcal: 350, protein: 15, carbs: 48, fat: 10, type: 'lunch' },
        { name: 'Smoothie Bowl with Almond Milk', calories: 280, kcal: 280, protein: 10, carbs: 42, fat: 8, type: 'breakfast' }
      ],
      'keto': [
        { name: 'Ribeye Steak with Butter & Asparagus', calories: 520, kcal: 520, protein: 48, carbs: 8, fat: 32, type: 'lunch' },
        { name: 'Salmon with Hollandaise Sauce', calories: 480, kcal: 480, protein: 42, carbs: 5, fat: 35, type: 'dinner' },
        { name: 'Bacon Eggs Avocado', calories: 420, kcal: 420, protein: 32, carbs: 6, fat: 30, type: 'breakfast' }
      ],
      'paleo': [
        { name: 'Grilled Chicken with Sweet Potato', calories: 380, kcal: 380, protein: 40, carbs: 28, fat: 10, type: 'lunch' },
        { name: 'Wild-Caught Fish with Vegetables', calories: 420, kcal: 420, protein: 38, carbs: 20, fat: 18, type: 'dinner' },
        { name: 'Eggs with Berries and Almonds', calories: 320, kcal: 320, protein: 18, carbs: 22, fat: 18, type: 'breakfast' }
      ],
      'pescatarian': [
        { name: 'Tuna Poke Bowl', calories: 420, kcal: 420, protein: 35, carbs: 38, fat: 10, type: 'lunch' },
        { name: 'Shrimp Pasta Primavera', calories: 380, kcal: 380, protein: 28, carbs: 42, fat: 10, type: 'lunch' },
        { name: 'Baked Cod with Roasted Vegetables', calories: 340, kcal: 340, protein: 32, carbs: 30, fat: 8, type: 'dinner' }
      ]
    };
    
    const fallbackMeals = fallbackMealsByDiet[dietType] || fallbackMealsByDiet['veg'];
    
    res.json({ success: true, meals: fallbackMeals });
  }
});

// Medication Routes
app.post('/api/medications', authMiddleware, async (req, res) => {
  try {
    const med = await Medication.create({ user_id: req.userId, ...req.body });
    res.status(201).json({ success: true, medication: med });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/medications', authMiddleware, async (req, res) => {
  try {
    const medications = await Medication.find({ user_id: req.userId });
    res.json({ success: true, medications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Workout Routes
app.post('/api/workouts', authMiddleware, async (req, res) => {
  try {
    const workout = await Workout.create({ user_id: req.userId, ...req.body });
    res.status(201).json({ success: true, workout });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/workouts', authMiddleware, async (req, res) => {
  try {
    const date = new Date().toISOString().split('T')[0];
    const workouts = await Workout.find({ user_id: req.userId, date });
    res.json({ success: true, workouts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Exercise database for intelligent selection
const exerciseDatabase = {
  'home-bodyweight': [
    { name: 'Push-ups', muscle_groups: ['chest', 'triceps', 'shoulders'], reps: '10-15', difficulty: 'moderate', form_tip: 'Keep body straight from head to heels', alternatives: ['Wall Push-ups', 'Incline Push-ups'] },
    { name: 'Squats', muscle_groups: ['quads', 'glutes', 'hamstrings'], reps: '12-20', difficulty: 'moderate', form_tip: 'Keep chest up and knees behind toes', alternatives: ['Pistol Squats', 'Jump Squats'] },
    { name: 'Lunges', muscle_groups: ['quads', 'glutes', 'hamstrings'], reps: '10-12 per leg', difficulty: 'moderate', form_tip: 'Front knee should not exceed toes', alternatives: ['Reverse Lunges', 'Walking Lunges'] },
    { name: 'Plank', muscle_groups: ['core', 'shoulders'], duration: '20-60 seconds', difficulty: 'moderate', form_tip: 'Keep hips level and core tight', alternatives: ['Side Plank', 'Plank with Leg Lift'] },
    { name: 'Burpees', muscle_groups: ['full-body', 'cardio'], reps: '8-12', difficulty: 'high', form_tip: 'Explosive movement, control your landing', alternatives: ['Modified Burpees', 'Step-back Burpees'] },
    { name: 'Mountain Climbers', muscle_groups: ['core', 'cardio'], duration: '30-60 seconds', difficulty: 'moderate', form_tip: 'Keep hips level and move rapidly', alternatives: ['Slow Mountain Climbers', 'Diamond Mountain Climbers'] },
    { name: 'Glute Bridges', muscle_groups: ['glutes', 'hamstrings'], reps: '15-20', difficulty: 'low', form_tip: 'Squeeze glutes at the top', alternatives: ['Single-leg Glute Bridges', 'Elevated Glute Bridges'] },
    { name: 'Tricep Dips', muscle_groups: ['triceps', 'chest'], reps: '8-15', difficulty: 'moderate', form_tip: 'Use a chair or couch', alternatives: ['Bench Dips', 'Wall Dips'] },
    { name: 'High Knees', muscle_groups: ['cardio', 'core'], duration: '30-60 seconds', difficulty: 'low', form_tip: 'Drive knees up to hip level', alternatives: ['Jump Rope', 'Jog in Place'] },
    { name: 'Jumping Jacks', muscle_groups: ['cardio', 'full-body'], duration: '30-60 seconds', difficulty: 'low', form_tip: 'Land softly and maintain rhythm', alternatives: ['Step Touches', 'Speed Jacks'] }
  ],
  'gym-dumbbells': [
    { name: 'Dumbbell Squats', muscle_groups: ['quads', 'glutes'], reps: '8-12', difficulty: 'moderate', form_tip: 'Hold dumbbells at shoulders', alternatives: ['Goblet Squats', 'Single-leg Dumbbell Squats'] },
    { name: 'Dumbbell Bench Press', muscle_groups: ['chest', 'triceps', 'shoulders'], reps: '8-12', difficulty: 'moderate', form_tip: 'Control the descent', alternatives: ['Incline Dumbbell Press', 'Floor Press'] },
    { name: 'Dumbbell Rows', muscle_groups: ['back', 'biceps'], reps: '8-12 per side', difficulty: 'moderate', form_tip: 'Retract shoulder blades', alternatives: ['Single Arm Rows', 'Renegade Rows'] },
    { name: 'Dumbbell Lunges', muscle_groups: ['quads', 'glutes'], reps: '10-12 per leg', difficulty: 'moderate', form_tip: 'Hold dumbbells at sides', alternatives: ['Bulgarian Split Squats', 'Walking Lunges'] },
    { name: 'Dumbbell Deadlifts', muscle_groups: ['posterior chain', 'glutes'], reps: '6-10', difficulty: 'high', form_tip: 'Hinge at hips, straight back', alternatives: ['Single-leg Deadlifts', 'Trap Bar Deadlifts'] }
  ],
  'gym-barbells': [
    { name: 'Barbell Squats', muscle_groups: ['quads', 'glutes'], reps: '6-10', difficulty: 'high', form_tip: 'Depth should be parallel or lower', alternatives: ['Front Squats', 'Hack Squats'] },
    { name: 'Bench Press', muscle_groups: ['chest', 'triceps'], reps: '6-10', difficulty: 'high', form_tip: 'Full range of motion', alternatives: ['Incline Press', 'Decline Press'] },
    { name: 'Deadlifts', muscle_groups: ['posterior chain', 'overall'], reps: '3-8', difficulty: 'high', form_tip: 'Explosive hip drive', alternatives: ['Sumo Deadlifts', 'Romanian Deadlifts'] },
    { name: 'Barbell Rows', muscle_groups: ['back', 'biceps'], reps: '6-10', difficulty: 'high', form_tip: 'Explosive pull, controlled eccentric', alternatives: ['Seal Rows', 'Yates Rows'] }
  ],
  'outdoor-no-equipment': [
    { name: 'Running', muscle_groups: ['cardio', 'legs'], duration: '20-40 minutes', difficulty: 'moderate', form_tip: 'Land midfoot, relax shoulders', alternatives: ['Sprinting', 'Interval Running'] },
    { name: 'Park Bench Steps', muscle_groups: ['quads', 'glutes', 'cardio'], reps: '10-15 per leg', difficulty: 'moderate', form_tip: 'Drive through heel', alternatives: ['Double Leg Bounds', 'Lateral Bounds'] },
    { name: 'Pull-ups', muscle_groups: ['back', 'biceps', 'shoulders'], reps: '5-12', difficulty: 'high', form_tip: 'Full range of motion', alternatives: ['Assisted Pull-ups', 'Negative Pull-ups'] },
    { name: 'Outdoor Running', muscle_groups: ['full-body', 'cardio'], duration: '30-60 minutes', difficulty: 'moderate', form_tip: 'Steady pace, controlled breathing', alternatives: ['Trail Running', 'Incline Running'] }
  ]
};

app.post('/api/workouts/protocol', authMiddleware, async (req, res) => {
  try {
    const { goal = 'general fitness', environment = 'home', equipment = 'bodyweight', availableTime = 30, fitnessLevel = 'intermediate', targetMuscles = '', injuries = '' } = req.body;
    
    // Get user profile for personalization
    const userProfile = await Profile.findOne({ user_id: req.userId });
    
    // Build comprehensive user health context
    let userContext = {
      age: userProfile?.personal_info?.age || 30,
      weight: userProfile?.personal_info?.weight_kg || 70,
      height: userProfile?.personal_info?.height_cm || 170,
      bmi: userProfile ? (userProfile.personal_info?.weight_kg / ((userProfile.personal_info?.height_cm / 100) ** 2)).toFixed(1) : 25,
      gender: userProfile?.personal_info?.gender || 'not specified',
      medicalHistory: userProfile?.medical_history?.chronic_conditions || [],
      injuries: injuries || (userProfile?.medical_history?.chronic_conditions?.join(', ') || 'none'),
      currentMedications: userProfile?.medical_history?.current_medications || [],
      fitnessLevel: fitnessLevel || 'intermediate'
    };
    
    // Determine workout characteristics based on goal and fitness level
    const goalConfig = {
      'weight loss': { focus: 'cardio and HIIT circuits', intensity: 'high', rest: 'minimal', repRange: '12-20', setRange: '3-4' },
      'strength building': { focus: 'compound movements with heavy resistance', intensity: 'high', rest: 'full recovery', repRange: '6-8', setRange: '4-5' },
      'muscle gain': { focus: 'hypertrophy with moderate weight and controlled reps', intensity: 'moderate-high', rest: '60-90 seconds', repRange: '8-12', setRange: '3-4' },
      'endurance': { focus: 'sustained cardio and moderate intensity', intensity: 'moderate', rest: 'minimal', repRange: '15-20', setRange: '2-3' },
      'flexibility': { focus: 'stretching and mobility work', intensity: 'low', rest: 'dynamic', repRange: '30-60s hold', setRange: '1-2' },
      'toning': { focus: 'moderate weights with higher reps', intensity: 'moderate', rest: '45-60 seconds', repRange: '12-15', setRange: '3' },
      'general fitness': { focus: 'balanced mix of strength and cardio', intensity: 'moderate', rest: '45-60 seconds', repRange: '10-12', setRange: '3' }
    };
    
    const config = goalConfig[goal.toLowerCase()] || goalConfig['general fitness'];
    
    // Build comprehensive Ollama prompt with context
    const userQuery = `Design a ${availableTime}-minute ${goal} workout for someone exercising at ${environment} with ${equipment}.
USER PROFILE: ${userContext.age} year old ${userContext.gender}, ${userContext.weight}kg, ${userContext.height}cm (BMI: ${userContext.bmi})
FITNESS LEVEL: ${userContext.fitnessLevel}
INJURIES/RESTRICTIONS: ${userContext.injuries}
MEDICATIONS: ${userContext.currentMedications.length ? userContext.currentMedications.join(', ') : 'None'}
Focus: ${config.focus}
Intensity: ${config.intensity}`;
    
    const systemPrompt = `You are an elite personal trainer and exercise physiology expert. Create a DETAILED, TIME-OPTIMIZED workout designed for someone with ${userContext.fitnessLevel} fitness level.

SAFETY & PERSONALIZATION:
- AVOID exercises that stress: ${userContext.injuries || 'none'}
- Consider medications affecting performance: ${userContext.currentMedications.join(', ') || 'none'}
- Age-appropriate progression (user is ${userContext.age} years old)
- BMI context: ${userContext.bmi} (adjust intensity accordingly)

WORKOUT STRUCTURE REQUIREMENTS:
- Warm-up: ${Math.max(3, Math.floor(availableTime * 0.1))} minutes
- Main work: ${availableTime - Math.max(4, Math.floor(availableTime * 0.2))} minutes
- Cool-down: ${Math.max(2, Math.floor(availableTime * 0.1))} minutes
- Generate EXACTLY ${availableTime <= 15 ? '2' : availableTime <= 30 ? '3-4' : availableTime <= 60 ? '5-6' : '7-8'} main exercises

EXERCISE DETAILS REQUIRED:
- Include PROGRESSIVE OVERLOAD strategy (weight/reps progression guide)
- Form cues specific to preventing injury
- Breathing patterns for each exercise
- Muscle engagement checkpoints
- Modification for ${userContext.fitnessLevel} level
- Alternative exercises if limitations apply

FORMAT (CRITICAL - one exercise per line):
ExerciseName | Sets: X Reps/Duration: Y | Intensity: low/moderate/high | Muscle: group1,group2 | Rest: Xs | Form: specific_cue | Breathing: pattern | Progression: next_level

EXAMPLE:
Arm Circles | Sets: 1 Duration: 30s | Intensity: low | Muscle: shoulders,arms | Rest: 0s | Form: full range, controlled | Breathing: continuous | Progression: add resistance band
Squats | Sets: 3 Reps: ${config.repRange} | Intensity: moderate | Muscle: quads,glutes,hamstrings | Rest: 60s | Form: chest up, knees track toes, depth to thighs parallel | Breathing: inhale down, exhale up | Progression: add weight or jump squat variant

GOAL SPECIFICS (${goal}):
- PRIMARY FOCUS: ${config.focus}
- INTENSITY LEVEL: ${config.intensity}
- REST STRATEGY: ${config.rest}
- REP RANGE: ${config.repRange}
- SETS PER EXERCISE: ${config.setRange}

EQUIPMENT CONSTRAINT:
- Only use: ${equipment}
- Location context: ${environment}
- Be realistic about space and safety

QUALITY STANDARDS:
1. Every exercise must have clear, actionable form cues
2. Include breathing patterns for optimal performance
3. Specify muscle engagement points
4. Provide progression pathway for next workout
5. Consider fatigue accumulation across circuit
6. Alternate opposing muscle groups for recovery
7. Include energy management (hard→moderate→recovery)

DO NOT include explanations or extra text, only formatted exercises.`;
    
    const response = await getAIResponse(userQuery, systemPrompt);
    let exercises = [];
    
    // Enhanced parsing of Ollama response with detailed form, breathing, and progression info
    if (response && response.length > 50) {
      response.split('\n').forEach((line, idx) => {
        const trimmed = line.trim();
        // Check if line looks like an exercise (has the pipe separator)
        if (trimmed.includes('|') && trimmed.length > 10 && exercises.length < 10) {
          try {
            const parts = trimmed.split('|').map(p => p.trim());
            if (parts.length >= 5) {
              const name = parts[0];
              
              // Extract sets and reps/duration
              const setsMatch = parts[1].match(/Sets:\s*(\d+)/i);
              const repsMatch = parts[1].match(/Reps:\s*(\d+[^|]*?)(?:\||$)/i);
              const durationMatch = parts[1].match(/Duration:\s*(\d+)/i);
              
              const sets = setsMatch ? parseInt(setsMatch[1]) : 3;
              const repsStr = repsMatch ? repsMatch[1].trim() : '12';
              const reps = parseInt(repsStr) || 12;
              const duration = durationMatch ? parseInt(durationMatch[1]) : Math.max(3, Math.floor(reps * 0.4));
              
              // Extract intensity
              let intensity = 'moderate';
              if (parts[2]) {
                const intStr = parts[2].toLowerCase();
                if (intStr.includes('high')) intensity = 'high';
                else if (intStr.includes('low')) intensity = 'low';
              }
              
              // Extract muscle groups
              const muscleLine = parts[3] || '';
              const muscles = muscleLine.toLowerCase().match(/muscle:\s*(.+?)(?:\||$)/i)?.[1]?.split(',').map(m => m.trim()) || ['full-body'];
              
              // Extract rest period
              const restMatch = parts[4]?.match(/(\d+)s/i) || parts[5]?.match(/(\d+)s/i);
              const rest = restMatch ? parseInt(restMatch[1]) : 60;
              
              // Extract form cue (improved)
              let formTip = 'Control the movement';
              parts.forEach(p => {
                const formMatch = p.match(/form:\s*(.+?)(?:\||$)/i);
                if (formMatch) formTip = formMatch[1].trim();
              });
              
              // Extract breathing pattern
              let breathingPattern = 'Exhale on exertion, inhale on return';
              parts.forEach(p => {
                const breathMatch = p.match(/breathing:\s*(.+?)(?:\||$)/i);
                if (breathMatch) breathingPattern = breathMatch[1].trim();
              });
              
              // Extract progression strategy
              let progression = 'Increase weight or reps next week';
              parts.forEach(p => {
                const progMatch = p.match(/progression:\s*(.+?)(?:\||$)/i);
                if (progMatch) progression = progMatch[1].trim();
              });
              
              // Validate exercise
              if (name.length > 2 && name.length < 100 && sets > 0 && sets < 10) {
                exercises.push({
                  name: name.substring(0, 80),
                  sets,
                  reps,
                  duration_minutes: duration,
                  intensity,
                  description: formTip || 'Controlled movement',
                  muscle_groups: muscles,
                  rest_seconds: Math.min(rest, 180),
                  form_tip: formTip,
                  breathing_pattern: breathingPattern,
                  progression_strategy: progression,
                  reps_description: repsStr,
                  alternative: null,
                  engagement_tips: name.toLowerCase().includes('squat') ? 'Engage glutes throughout, avoid knees caving inward' : 
                                   name.toLowerCase().includes('push') ? 'Keep core tight, shoulders back' :
                                   name.toLowerCase().includes('plank') ? 'Press forearms into ground, engage full core' :
                                   'Focus on muscle engagement throughout movement'
                });
              }
            }
          } catch (e) {
            // Silently skip malformed lines
          }
        }
      });
    }
    
    // Fallback: Use enhanced exercise database if Ollama parsing didn't produce good results
    if (exercises.length < 2) {
      const dbKey = `${environment}-${equipment}`.toLowerCase();
      const availableExercises = exerciseDatabase[dbKey] || exerciseDatabase['home-bodyweight'];
      
      // Add warm-up with personalization
      exercises.push({
        name: 'Dynamic Warm-up',
        sets: 1,
        reps: 0,
        duration_minutes: Math.max(2, Math.floor(availableTime * 0.1)),
        intensity: 'low',
        description: 'Light cardio and dynamic stretching',
        muscle_groups: ['full-body'],
        rest_seconds: 0,
        form_tip: 'Move through full range of motion smoothly',
        breathing_pattern: 'Continuous steady breathing',
        progression_strategy: 'Add more range of motion or speed as you warm up',
        engagement_tips: 'Gradually increase heart rate and muscle temperature',
        reps_description: `${Math.max(2, Math.floor(availableTime * 0.1))} minutes`
      });
      
      // Add main exercises
      const numMainExercises = availableTime <= 15 ? 2 : availableTime <= 30 ? 3 : availableTime <= 60 ? 5 : 7;
      const mainWorkoutTime = availableTime - Math.max(2, Math.floor(availableTime * 0.1)) * 2; // Subtract warm-up and cool-down
      const timePerExercise = Math.floor(mainWorkoutTime / numMainExercises);
      
      for (let i = 0; i < Math.min(numMainExercises, availableExercises.length); i++) {
        const exercise = availableExercises[i];
        exercises.push({
          name: exercise.name,
          sets: Math.max(2, Math.floor(timePerExercise / 5)),
          reps: exercise.reps ? parseInt(exercise.reps.split('-')[0]) : 10,
          duration_minutes: timePerExercise,
          intensity: exercise.difficulty,
          description: exercise.form_tip,
          muscle_groups: exercise.muscle_groups,
          rest_seconds: 60,
          form_tip: exercise.form_tip,
          breathing_pattern: exercise.name.includes('Burp') ? 'Exhale on jump, inhale on reset' : 'Exhale on exertion, inhale on return',
          progression_strategy: `Try: ${exercise.alternatives?.[0] || 'increase weight or reps'} for more challenge`,
          engagement_tips: `Engage ${exercise.muscle_groups.join(', ')} throughout`,
          reps_description: exercise.reps || `${exercise.duration} ${exercise.duration ? 'minutes' : ''}`,
          alternative: exercise.alternatives ? exercise.alternatives[0] : null
        });
      }
      
      // Add cool-down with detailed guidance
      exercises.push({
        name: 'Cool-down & Stretching',
        sets: 1,
        reps: 0,
        duration_minutes: Math.max(2, Math.floor(availableTime * 0.1)),
        intensity: 'low',
        description: 'Static stretching and recovery',
        muscle_groups: ['full-body'],
        rest_seconds: 0,
        form_tip: 'Hold each stretch with comfortable tension, no bouncing',
        breathing_pattern: 'Deep diaphragmatic breathing, 4 counts in, 6 counts out',
        progression_strategy: 'Gradually increase stretch depth as flexibility improves',
        engagement_tips: 'Focus on muscles worked during main session',
        reps_description: `${Math.max(2, Math.floor(availableTime * 0.1))} minutes`
      });
    }
    
    // Add comprehensive workout tips
    const workoutTips = {
      warmup: `Start with ${Math.max(2, Math.floor(availableTime * 0.1))} minutes of light cardio and dynamic stretches to prepare your body for ${config.intensity} intensity work`,
      cooldown: `Finish with static stretching focusing on worked muscles. Hold each stretch for 20-30 seconds. Deep breathing aids recovery.`,
      progression: `${config.intensity === 'high' ? 'Increase intensity each week by adding weight, reps, or reducing rest periods. Aim for 5-10% progression weekly.' : 'Gradually increase reps or reduce rest to progress. Once you can complete all sets with good form, add weight or difficulty.'}`,
      recovery: `Allow ${config.intensity === 'high' ? '48-72' : '24-48'} hours between intense sessions for the same muscle groups. Consider active recovery on rest days.`,
      breathing: 'Exhale during the hardest part of the exercise (exertion), inhale during the easier part (return). Never hold your breath.',
      nutrition: `For ${goal.toLowerCase()}, consume ${goal === 'muscle gain' ? 'adequate protein (1.6-2.2g/kg)' : goal === 'weight loss' ? 'a slight caloric deficit with adequate protein' : 'balanced macros'} within 2 hours post-workout.`,
      safety: `Stop immediately if you feel sharp pain or dizziness. Form is more important than weight or speed. Consider consulting a trainer if new to exercise.`,
      modifications: `${userContext.fitnessLevel === 'beginner' ? 'Perform exercise with reduced range of motion or lighter resistance.' : userContext.fitnessLevel === 'advanced' ? 'Add tempo variations, pauses, or advanced variations for increased difficulty.' : 'Standard prescribed form and intensity.'}`
    };
    
    res.json({ 
      success: true, 
      exercises,
      totalDuration: availableTime,
      goal,
      environment,
      equipment,
      fitnessLevel: userContext.fitnessLevel,
      userInfo: {
        age: userContext.age,
        bmi: userContext.bmi,
        injuries: userContext.injuries
      },
      tips: workoutTips,
      advancedFeatures: {
        progressiveOverload: 'Each week, increase weight by 2-5% or add 1-2 more reps while maintaining form',
        periodization: `Follow a ${Math.ceil(availableTime / 15)}-week cycle: 2 weeks building, 1 week deload (lighter intensity)`,
        muscleRecovery: `${config.rest === 'full recovery' ? 'Allow maximum recovery between sets' : config.rest === 'minimal' ? 'Minimize rest to build conditioning' : 'Balanced rest for work capacity'}`
      }
    });
  } catch (error) {
    console.error('Workout protocol error:', error);
    
    // Intelligent fallback with enhanced details
    const fallbackExercises = [
      { 
        name: 'Warm-up Jog/Walk', 
        sets: 1, 
        reps: 0, 
        duration_minutes: 3, 
        intensity: 'low', 
        description: 'Gradually increase heart rate', 
        muscle_groups: ['cardio', 'legs'], 
        rest_seconds: 0,
        form_tip: 'Start slow, land midfoot, relax shoulders',
        breathing_pattern: 'Steady continuous breathing',
        progression_strategy: 'Increase pace or add jog intervals',
        engagement_tips: 'Feel heart rate increase, warm up joints'
      },
      { 
        name: 'Bodyweight Squats', 
        sets: 3, 
        reps: 12, 
        duration_minutes: 10, 
        intensity: 'moderate', 
        description: 'Leg strength and power', 
        muscle_groups: ['quads', 'glutes', 'hamstrings'], 
        rest_seconds: 60,
        form_tip: 'Chest up, knees track toes, go to parallel depth',
        breathing_pattern: 'Inhale at top, exhale as you squat down, inhale at bottom, exhale as you rise',
        progression_strategy: 'Add jump squat, pistol squat, or goblet squat with weight',
        engagement_tips: 'Feel glutes and quads engage, avoid knee valgus'
      },
      { 
        name: 'Push-ups or Upper Body Push', 
        sets: 3, 
        reps: 10, 
        duration_minutes: 10, 
        intensity: 'moderate', 
        description: 'Chest and triceps strength', 
        muscle_groups: ['chest', 'triceps', 'shoulders'], 
        rest_seconds: 60,
        form_tip: 'Body straight, hands shoulder-width, lower chest to hand level',
        breathing_pattern: 'Inhale at top, exhale as you descend, inhale at bottom, exhale as you push up',
        progression_strategy: 'Try incline push-ups, diamond push-ups, or add weight vest',
        engagement_tips: 'Keep core tight, feel chest and triceps work'
      },
      { 
        name: 'Core Work (Plank or Crunches)', 
        sets: 3, 
        reps: 15, 
        duration_minutes: 5, 
        intensity: 'moderate', 
        description: 'Core stability and strength', 
        muscle_groups: ['core', 'abs'], 
        rest_seconds: 45,
        form_tip: 'Plank: hips level, engage core. Crunch: hands light on head, lift shoulders',
        breathing_pattern: 'Exhale as you contract, inhale as you return',
        progression_strategy: 'Add side planks, mountain climbers, or weighted crunches',
        engagement_tips: 'Feel your core fully engaged throughout'
      },
      { 
        name: 'Cool-down Stretching', 
        sets: 1, 
        reps: 0, 
        duration_minutes: 2, 
        intensity: 'low', 
        description: 'Flexibility and recovery', 
        muscle_groups: ['full-body'], 
        rest_seconds: 0,
        form_tip: 'Hold each stretch with slight tension, no bouncing, at comfortable depth',
        breathing_pattern: 'Deep diaphragmatic breathing: 4 counts in, 6 counts out',
        progression_strategy: 'Gradually deepen stretches as flexibility improves',
        engagement_tips: 'Relax into stretches, feel muscles lengthen and calm'
      }
    ];
    
    res.json({ 
      success: true, 
      exercises: fallbackExercises,
      totalDuration: 30,
      fallbackMode: true,
      tips: {
        warmup: 'Start with 3-5 minutes of light cardio and dynamic stretches',
        cooldown: 'Static stretching focusing on worked muscles, hold 20-30 seconds each',
        progression: 'Increase weight or reps by 5-10% weekly while maintaining form',
        recovery: 'Allow adequate rest between sets based on goal (45s-2min)',
        breathing: 'Never hold your breath - maintain steady breathing throughout',
        nutrition: 'Refuel with protein and carbs within 2 hours post-workout',
        form: 'Quality form prevents injury and ensures muscle engagement'
      }
    });
  }
});

// Appointment Routes
app.post('/api/appointments', authMiddleware, async (req, res) => {
  try {
    const appt = await Appointment.create({ user_id: req.userId, ...req.body });
    res.status(201).json({ success: true, appointment: appt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/appointments', authMiddleware, async (req, res) => {
  try {
    const appointments = await Appointment.find({ user_id: req.userId });
    res.json({ success: true, appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Goal Routes
app.post('/api/goals', authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.create({ user_id: req.userId, ...req.body });
    res.status(201).json({ success: true, goal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/goals', authMiddleware, async (req, res) => {
  try {
    const goals = await Goal.find({ user_id: req.userId });
    res.json({ success: true, goals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Document Routes
app.post('/api/documents', authMiddleware, async (req, res) => {
  try {
    const doc = await Document.create({ user_id: req.userId, ...req.body });
    res.status(201).json({ success: true, document: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/documents', authMiddleware, async (req, res) => {
  try {
    const documents = await Document.find({ user_id: req.userId });
    res.json({ success: true, documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Habit Routes
app.post('/api/habits', authMiddleware, async (req, res) => {
  try {
    const { habit } = req.body;
    const date = new Date().toISOString().split('T')[0];
    const habitLog = await Habit.create({ user_id: req.userId, habit, date });
    res.status(201).json({ success: true, habit: habitLog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/habits', authMiddleware, async (req, res) => {
  try {
    const habits = await Habit.find({ user_id: req.userId });
    res.json({ success: true, habits });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Consultation Routes (AI)
app.post('/api/consultation', authMiddleware, async (req, res) => {
  try {
    const { query, type, profile } = req.body;
    
    // Fetch profile from DB if not provided
    let userProfile = profile;
    if (!userProfile) {
      userProfile = await Profile.findOne({ user_id: req.userId });
    }

    let systemPrompt = 'You are Luna, a friendly health buddy. Help with health advice in simple language.';
    
    // Build personalized system prompt based on user profile if provided
    if (userProfile) {
      const { full_name, age, gender, health_goal, weight_kg, height_cm, blood_type, medical_history, lifestyle } = userProfile;
      
      // Calculate BMI if height and weight are available
      let bmiStr = '';
      if (height_cm && weight_kg) {
        const heightM = height_cm / 100;
        const bmi = (weight_kg / (heightM * heightM)).toFixed(1);
        bmiStr = `BMI: ${bmi}, `;
      }
      
      // Build health context string
      let healthContext = `User Profile Context: ${full_name} is a ${age}-year-old ${gender}. ${bmiStr}`;
      
      if (health_goal) {
        healthContext += `Health Goal: ${health_goal.replace('_', ' ')}. `;
      }
      if (blood_type) {
        healthContext += `Blood Type: ${blood_type}. `;
      }
      if (medical_history?.chronic_conditions?.length > 0) {
        healthContext += `Conditions: ${medical_history.chronic_conditions.join(', ')}. `;
      }
      if (medical_history?.allergies?.length > 0) {
        healthContext += `Allergies: ${medical_history.allergies.join(', ')}. `;
      }
      if (medical_history?.current_medications?.length > 0) {
        healthContext += `Current Medications: ${medical_history.current_medications.join(', ')}. `;
      }
      if (lifestyle?.diet_type) {
        healthContext += `Diet Preference: ${lifestyle.diet_type}. `;
      }
      if (lifestyle?.exercise_frequency) {
        healthContext += `Exercise Frequency: ${lifestyle.exercise_frequency}. `;
      }

      // Type-specific personalized prompts
      if (type === 'general') {
        systemPrompt = `You are Luna, a personalized health buddy for ${full_name}. You have access to their health profile: ${healthContext}
        Use this information to give personalized, relevant health advice. Be friendly, supportive, and keep responses in simple language.`;
      } else if (type === 'nutrition') {
        systemPrompt = `You are a nutritionist buddy. Client: ${full_name} ${healthContext}
        Provide nutrition advice tailored to their profile, health goals, and preferences. Keep it practical and easy to follow.`;
      } else if (type === 'fitness') {
        systemPrompt = `You are a fitness coach. Client: ${full_name} ${healthContext}
        Recommend exercises and fitness routines tailored to their fitness level, health goal, and any conditions they have. Be encouraging!`;
      } else if (type === 'mental') {
        systemPrompt = `You are a supportive mental health counselor. Client: ${full_name} ${healthContext}
        Provide mental wellness and stress management advice tailored to their lifestyle and situation.`;
      }
    } else {
      // Fallback prompts if no profile provided
      if (type === 'general') {
        systemPrompt = 'You are Luna, a friendly health buddy. Help with general health advice in simple language.';
      } else if (type === 'nutrition') {
        systemPrompt = 'You are a nutritionist. Give practical nutrition advice in simple language.';
      } else if (type === 'fitness') {
        systemPrompt = 'You are a fitness coach. Give workout advice.';
      } else if (type === 'mental') {
        systemPrompt = 'You are a mental health counselor. Give supportive advice.';
      }
    }

    systemPrompt += '\n\nKeep responses concise, friendly, and avoid markdown formatting. Always be encouraging and supportive.';

    const aiResponse = await getAIResponse(query, systemPrompt);

    const conversation = await Conversation.create({
      user_id: req.userId,
      query,
      response: aiResponse,
      type
    });

    res.json({ success: true, conversation });
  } catch (error) {
    console.error('Consultation error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// NEW: Comprehensive Health Insights
app.get('/api/health-insights', authMiddleware, async (req, res) => {
  try {
    const insights = await generateHealthInsights(req.userId);
    if (!insights) {
      return res.status(400).json({ success: false, message: 'Unable to generate insights - please fill out your profile' });
    }
    
    // Store insights in database
    const profile = await Profile.findOne({ user_id: req.userId });
    if (profile) {
      profile.last_health_insights = {
        content: insights,
        generated_at: new Date()
      };
      await profile.save();
    }

    res.json({ success: true, insights });
  } catch (error) {
    console.error('Health insights error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// NEW: Cycle Predictions (Women's Health)
app.get('/api/cycle-predictions', authMiddleware, async (req, res) => {
  try {
    const predictions = await generateCyclePredictions(req.userId);
    if (!predictions) {
      return res.status(400).json({ success: false, message: 'Cycle predictions not available for this user' });
    }

    // Store predictions
    const profile = await Profile.findOne({ user_id: req.userId });
    if (profile && profile.womens_health_data) {
      profile.womens_health_data.last_predictions = {
        content: predictions,
        generated_at: new Date()
      };
      await profile.save();
    }

    res.json({ success: true, predictions });
  } catch (error) {
    console.error('Cycle predictions error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// NEW: Personalized Workout Recommendations
app.get('/api/recommendations/workout', authMiddleware, async (req, res) => {
  try {
    const recommendations = await generatePersonalizedRecommendations(req.userId, 'workout');
    res.json({ success: true, recommendations });
  } catch (error) {
    console.error('Workout recommendations error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// NEW: Personalized Nutrition Plan
app.get('/api/recommendations/nutrition', authMiddleware, async (req, res) => {
  try {
    const recommendations = await generatePersonalizedRecommendations(req.userId, 'nutrition');
    res.json({ success: true, recommendations });
  } catch (error) {
    console.error('Nutrition recommendations error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// NEW: Sleep Optimization
app.get('/api/recommendations/sleep', authMiddleware, async (req, res) => {
  try {
    const recommendations = await generatePersonalizedRecommendations(req.userId, 'sleep');
    res.json({ success: true, recommendations });
  } catch (error) {
    console.error('Sleep recommendations error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// NEW: Women's Health Insights
app.get('/api/womens-health-insight', authMiddleware, async (req, res) => {
  try {
    const profile = await Profile.findOne({ user_id: req.userId });
    if (!profile || profile.personal_info?.gender !== 'female') {
      return res.status(400).json({ success: false, message: 'Not available for this user' });
    }

    const history = profile.womens_health_data?.history || [];
    const recentDays = 30;
    const recentEntries = history.slice(-recentDays).reverse(); // Most recent first
    
    // Calculate current cycle day
    const startDate = new Date(profile.womens_health_data?.last_cycle_start || new Date());
    const today = new Date();
    const msPerDay = 86400000;
    const daysSinceStart = Math.floor((today.getTime() - startDate.getTime()) / msPerDay);
    const cycleLength = profile.womens_health_data?.cycle_length || 28;
    const currentCycleDay = (daysSinceStart % cycleLength) + 1;
    
    // Determine phase
    let currentPhase = 'Follicular';
    const periodLength = profile.womens_health_data?.period_length || 5;
    if (currentCycleDay <= periodLength) currentPhase = 'Menstrual';
    else if (currentCycleDay >= 13 && currentCycleDay <= 15) currentPhase = 'Ovulation';
    else if (currentCycleDay > 15) currentPhase = 'Luteal';

    let prompt = `You are a reproductive health specialist and wellness coach. Analyze this woman's cycle and provide deeply personalized insights:

USER PROFILE:
- Name: ${profile.full_name}
- Age: ${profile.personal_info?.age}
- Current Cycle Phase: ${currentPhase} (Day ${currentCycleDay}/${cycleLength})
- Average Cycle: ${cycleLength} days | Period: ${periodLength} days

RECENT CYCLE DATA (Last 30 days - ${recentEntries.length} logged days):
${recentEntries.slice(0, 10).map((e, i) => `• ${e.date}: Flow=${e.flow}, Energy=${e.energy_level || 5}/10, Mood=${e.mood}, Pain=${e.period_pain || 0}/10, Stress=${e.stress_level}, Sleep=${e.sleep_hours || 0}h`).join('\n')}

IDENTIFIED PATTERNS:
- Common symptoms: ${recentEntries.flatMap(e => e.symptoms || []).filter((v, i, a) => a.indexOf(v) === i).join(', ') || 'None logged'}
- Mood trends: ${recentEntries.slice(0, 14).map(e => e.mood).filter((m, i, a) => a.indexOf(m) === i).join(', ')}
- Average energy: ${Math.round(recentEntries.reduce((sum, e) => sum + (e.energy_level || 5), 0) / Math.max(1, recentEntries.length))}/10
- Average pain level: ${(recentEntries.reduce((sum, e) => sum + (e.period_pain || 0), 0) / Math.max(1, recentEntries.length)).toFixed(1)}/10
- Average sleep: ${(recentEntries.reduce((sum, e) => sum + (e.sleep_hours || 0), 0) / Math.max(1, recentEntries.length)).toFixed(1)} hours

CURRENT PHASE CONTEXT (${currentPhase}):
${currentPhase === 'Menstrual' ? 'Hormones: Low estrogen/progesterone | Body needs: Rest, iron, gentle movement' : 
  currentPhase === 'Follicular' ? 'Hormones: Rising estrogen | Body needs: Challenge, growth, social connection' :
  currentPhase === 'Ovulation' ? 'Hormones: Peak estrogen & LH surge | Body needs: Peak performance, ambitious goals' :
  'Hormones: High progesterone | Body needs: Nourishment, introspection, self-care'}

PROVIDE IN YOUR RESPONSE:
1. Current Phase Assessment: Deep analysis of where she is in her cycle and what that means
2. Energy & Well-being Insight: How energy levels correlate with cycle phase
3. Symptom Guidance: What symptoms are expected vs concerning
4. Phase-Specific Optimization: Tailored strategies for current phase
5. Actionable Advice: Specific, evidence-based recommendations for next 7 days
6. When to Seek Support: Health concerns that warrant professional consultation

TONE: Supportive, empowering, practical. Address her as a partner in her own health journey.`;

    const insight = await getAIResponse('Womens health analysis', prompt);
    res.json({ success: true, insight });
  } catch (error) {
    console.error('Womens health insight error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/consultation/history', authMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const conversations = await Conversation.find({ user_id: req.userId })
      .sort({ created_at: -1 })
      .limit(limit);
    res.json({ success: true, conversations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// AI Status
app.get('/api/ai-status', async (req, res) => {
  const ollamaHealthy = await checkOllamaHealth();
  res.json({ 
    success: true, 
    ai_enabled: AI_ENABLED && ollamaHealthy,
    ai_provider: 'Ollama',
    ollama_model: OLLAMA_MODEL,
    ollama_available: ollamaHealthy,
    status: ollamaHealthy && AI_ENABLED ? `enabled (${OLLAMA_MODEL})` : 'disabled (using mock responses)'
  });
});

// Health Status
app.get('/api/db-status', authMiddleware, async (req, res) => {
  try {
    const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    res.json({ success: true, database: 'MongoDB', status: mongoStatus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Meal Recipe Endpoint
app.post('/api/meal-recipe', authMiddleware, async (req, res) => {
  try {
    const { mealName, dietType } = req.body;
    
    if (!mealName) {
      return res.status(400).json({ success: false, message: 'Meal name required' });
    }

    const recipePrompt = `You are a professional chef and nutritionist. Provide a detailed recipe for: "${mealName}"
    
    Format EXACTLY as follows with NO extra text:
    
    INGREDIENTS:
    - Ingredient 1 (quantity)
    - Ingredient 2 (quantity)
    - Ingredient 3 (quantity)
    ... (list up to 10 ingredients)
    
    INSTRUCTIONS:
    1. Step 1
    2. Step 2
    3. Step 3
    ... (step-by-step cooking instructions)
    
    COOKING TIME: X minutes
    DIFFICULTY: Easy/Medium/Hard
    TIPS: Quick cooking tips or substitutions
    
    Make sure the recipe is ${dietType || 'balanced'} and practical.`;

    const recipeResponse = await getAIResponse(`Recipe for ${mealName}`, recipePrompt);
    
    // Parse recipe response
    let recipe = {
      mealName,
      ingredients: [],
      instructions: [],
      cookingTime: 30,
      difficulty: 'Medium',
      tips: ''
    };

    if (recipeResponse && recipeResponse.length > 50) {
      const lines = recipeResponse.split('\n');
      let section = '';
      
      for (let line of lines) {
        line = line.trim();
        
        if (line.includes('INGREDIENTS:')) {
          section = 'ingredients';
          continue;
        }
        if (line.includes('INSTRUCTIONS:')) {
          section = 'instructions';
          continue;
        }
        if (line.includes('COOKING TIME:')) {
          const timeMatch = line.match(/(\d+)\s*minutes/);
          if (timeMatch) recipe.cookingTime = parseInt(timeMatch[1]);
          section = '';
          continue;
        }
        if (line.includes('DIFFICULTY:')) {
          const diffMatch = line.match(/DIFFICULTY:\s*(.+?)(?:\n|$)/);
          if (diffMatch) recipe.difficulty = diffMatch[1].trim();
          section = '';
          continue;
        }
        if (line.includes('TIPS:')) {
          const tipsMatch = line.match(/TIPS:\s*(.+?)(?:\n|$)/);
          if (tipsMatch) recipe.tips = tipsMatch[1].trim();
          section = '';
          continue;
        }
        
        // Parse ingredients (lines starting with -)
        if (section === 'ingredients' && line.startsWith('-')) {
          const ingredient = line.substring(1).trim();
          if (ingredient.length > 2 && recipe.ingredients.length < 10) {
            recipe.ingredients.push(ingredient);
          }
        }
        
        // Parse instructions (lines starting with number.)
        if (section === 'instructions' && /^\d+\.\s/.test(line)) {
          const instruction = line.replace(/^\d+\.\s*/, '').trim();
          if (instruction.length > 3 && recipe.instructions.length < 10) {
            recipe.instructions.push(instruction);
          }
        }
      }
    }

    // Fallback recipe if AI parsing fails
    if (recipe.ingredients.length === 0 || recipe.instructions.length === 0) {
      recipe = {
        mealName,
        ingredients: [
          'Main protein or base ingredient',
          'Selection of fresh vegetables',
          'Cooking oil or butter (1-2 tbsp)',
          'Salt and pepper to taste',
          'Garlic and spices for flavor'
        ],
        instructions: [
          'Prepare all ingredients by washing and cutting into appropriate sizes',
          'Heat oil or butter in a pan over medium heat',
          'Add aromatics (garlic, onions) and cook until fragrant',
          'Add main ingredients and cook until done',
          'Season to taste and serve hot'
        ],
        cookingTime: 30,
        difficulty: 'Medium',
        tips: 'Feel free to substitute ingredients based on availability and preference. Cook fresh ingredients for best results.'
      };
    }

    console.log(`📖 Generated recipe for: ${mealName}`);
    res.json({ success: true, recipe });
  } catch (error) {
    console.error('Recipe generation error:', error);
    res.json({ 
      success: true, 
      recipe: {
        mealName: req.body.mealName || 'Meal',
        ingredients: ['Prepare ingredients to your preference'],
        instructions: ['Cook according to your preferred method'],
        cookingTime: 30,
        difficulty: 'Medium',
        tips: 'Adjust seasonings to taste'
      }
    });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'MedSage Backend API Server', status: 'running', port: PORT });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 MedSage Backend Server running on http://localhost:${PORT}`);
  
  if (OLLAMA_AVAILABLE && AI_ENABLED) {
    console.log(`🤖 AI (Ollama - ${OLLAMA_MODEL}) is ENABLED`);
  } else if (AI_ENABLED) {
    console.log('🤖 AI is running with MOCK RESPONSES');
  } else {
    console.log('🤖 AI is disabled');
  }
});
