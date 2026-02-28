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
let AI_ENABLED = process.env.AI_ENABLED === 'true';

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

const getAIResponse = async (query, systemPrompt = 'You are Luna, a friendly health buddy. Help the user with health advice in simple, friendly language. Keep responses concise and to the point. No markdown formatting.') => {
  // Try Ollama first if available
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

  // Fallback to smart mock responses
  return getDefaultAIResponse(query, systemPrompt);
};

const getDefaultAIResponse = (query, systemPrompt) => {
  // Intelligent mock responses based on query type
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('water') || lowerQuery.includes('hydration')) {
    return `Great job staying hydrated! Try to drink water consistently throughout the day. A good target is 8 glasses or about 2 liters daily. Start with a glass when you wake up and before each meal.`;
  }
  if (lowerQuery.includes('meal') || lowerQuery.includes('food') || lowerQuery.includes('nutrition')) {
    return `Healthy eating starts with balance! Include lean proteins, plenty of vegetables, whole grains, and healthy fats in your meals. Eat slowly and listen to your body's hunger signals. You're doing great by tracking your food!`;
  }
  if (lowerQuery.includes('exercise') || lowerQuery.includes('workout') || lowerQuery.includes('fitness')) {
    return `Physical activity is amazing for your health! Aim for at least 150 minutes of moderate exercise per week. Mix cardio with strength training for best results. Remember to warm up, cool down, and rest between intense sessions.`;
  }
  if (lowerQuery.includes('stress') || lowerQuery.includes('anxiety') || lowerQuery.includes('mindset')) {
    return `Taking care of your mental health is just as important as physical health. Try meditation, deep breathing, journaling, or activities you enjoy. It's okay to feel stressed sometimes. Be gentle with yourself.`;
  }
  if (lowerQuery.includes('sleep') || lowerQuery.includes('rest')) {
    return `Quality sleep is crucial for health! Aim for 7-9 hours nightly. Keep a consistent sleep schedule, avoid screens 1 hour before bed, and create a comfortable sleeping environment. Sweet dreams!`;
  }
  if (lowerQuery.includes('goal')) {
    return `Setting health goals is wonderful! Make them specific, measurable, and realistic. Break big goals into smaller steps. Celebrate small wins along the way. You're on the right track!`;
  }

  return `Thanks for sharing! I'm here to help you feel your best. Keep listening to your body, stay consistent with healthy habits, and remember that small steps lead to big changes. You've got this!`;
};

// Check Ollama availability on startup
await checkOllamaHealth();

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
  age: Number,
  gender: String,
  weight_kg: Number,
  height_cm: Number,
  health_goal: String,
  blood_type: String,
  chronic_conditions: [String],
  allergies: [String],
  smoking: String,
  alcohol: String,
  exercise_frequency: String,
  diet_type: String,
  meal_preference: String,
  workout_location: String,
  available_equipment: String,
  wake_up_time: String,
  sleep_time: String,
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

const mealSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  name: String,
  calories: Number,
  protein: Number,
  carbs: Number,
  fat: Number,
  date: String,
  time: String,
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
    const { email, password, full_name, ...profileData } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create user
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      full_name
    });

    // Create profile
    const profile = await Profile.create({
      user_id: user._id.toString(),
      email: user.email,
      full_name: user.full_name,
      ...profileData
    });

    // Generate token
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

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isValidPassword = await bcryptjs.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Generate token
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
    const profile = await Profile.findOne({ user_id: req.userId });
    res.json({ success: true, profile });
  } catch (error) {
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

app.post('/api/meals/plan', authMiddleware, async (req, res) => {
  try {
    const { context } = req.body;
    const userQuery = context || 'Generate healthy meal recommendations for someone looking to eat better';
    
    const systemPrompt = 'You are a nutritionist. Suggest 3 healthy meals. Be concise. For each meal provide the name and calories only.';
    
    const response = await getAIResponse(userQuery, systemPrompt);
    console.log('Meal AI Response:', response);
    
    // Parse the AI response - extract meal names and calories
    let meals = [];
    
    // Split by numbers followed by dots or dashes (numbered lists)
    const mealBlocks = response.split(/\d+\\.| -| \\*/).filter(b => b.trim());
    
    mealBlocks.forEach((block, idx) => {
      const text = block.trim();
      if (text.length > 10) {
        // Extract name - take text before any dash or number
        let name = text.split(/[-—:]/)[0].trim();
        name = name.replace(/^[*_]+|[*_]+$/g, '').trim();
        
        // Extract calories
        const caloriesMatch = text.match(/(\d{2,4})\s*(cal|calories)/i);
        const calories = caloriesMatch ? Math.min(Math.max(200, parseInt(caloriesMatch[1])), 800) : 300 + (idx * 150);
        
        // Get meal type from text or default
        const typeMatch = text.match(/(breakfast|lunch|dinner|snack)/i);
        const type = typeMatch ? typeMatch[1].toLowerCase() : (idx === 0 ? 'breakfast' : idx === 1 ? 'lunch' : 'dinner');
        
        if (name.length > 3 && calories > 100) {
          meals.push({
            name: name.substring(0, 60),
            type,
            calories,
            kcal: calories,
            protein: Math.floor(calories * 0.3 / 4),
            carbs: Math.floor(calories * 0.45 / 4),
            fat: Math.floor(calories * 0.25 / 9)
          });
        }
      }
    });
    
    // Ensure we always return 3 meals
    while (meals.length < 3) {
      const defaults = [
        { name: 'Grilled Chicken with Quinoa & Veggies', calories: 420, kcal: 420, protein: 38, carbs: 42, fat: 8, type: 'lunch' },
        { name: 'Greek Yogurt with Berries & Granola', calories: 280, kcal: 280, protein: 15, carbs: 35, fat: 6, type: 'breakfast' },
        { name: 'Baked Salmon with Sweet Potato & Broccoli', calories: 520, kcal: 520, protein: 42, carbs: 48, fat: 15, type: 'dinner' }
      ];
      meals.push(defaults[meals.length % 3]);
    }
    meals = meals.slice(0, 3);
    
    res.json({ success: true, meals });
  } catch (error) {
    console.error('Meal planning error:', error);
    res.json({ success: true, meals: [
      { name: 'Grilled Chicken Salad', calories: 320, kcal: 320, protein: 35, carbs: 15, fat: 8, type: 'lunch' },
      { name: 'Quinoa Bowl with Veggies', calories: 280, kcal: 280, protein: 12, carbs: 45, fat: 6, type: 'lunch' },
      { name: 'Salmon with Vegetables', calories: 420, kcal: 420, protein: 40, carbs: 20, fat: 15, type: 'dinner' }
    ]});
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

app.post('/api/workouts/protocol', authMiddleware, async (req, res) => {
  try {
    const { goal = 'general fitness', environment = 'home', frequency = 'weekly' } = req.body;
    
    const userQuery = `Create a ${frequency} ${goal} workout routine for ${environment} exercising`;
    const systemPrompt = 'You are a fitness coach. Suggest 3-4 exercises. Be concise.';
    
    const response = await getAIResponse(userQuery, systemPrompt);
    console.log('Workout AI Response:', response);
    
    // Parse the AI response - extract exercise names
    let exercises = [];
    
    // Split by numbers or bullets
    const exerciseBlocks = response.split(/\d+\\.| -| \\*/).filter(b => b.trim());
    
    exerciseBlocks.forEach((block, idx) => {
      const text = block.trim();
      if (text.length > 3 && text.length < 200) {
        // Extract name
        let name = text.split(/[-—:/,]/)[0].trim();
        name = name.replace(/^[*_]+|[*_]+$/g, '').trim();
        
        // Extract sets x reps pattern\n        const setsRepsMatch = text.match(/(\d+)\s*x\s*(\d+)/);
        const sets = setsRepsMatch ? parseInt(setsRepsMatch[1]) : 3;
        const reps = setsRepsMatch ? parseInt(setsRepsMatch[2]) : 10;
        
        // Extract duration\n        const durationMatch = text.match(/(\d+)\s*(?:min|minutes)?/);
        const duration_minutes = durationMatch ? parseInt(durationMatch[1]) : 20;
        
        // Determine intensity\n        const intensity = text.toLowerCase().includes('high') || text.toLowerCase().includes('intense') ? 'high' : text.toLowerCase().includes('light') || text.toLowerCase().includes('easy') ? 'low' : 'moderate';
        
        // Get description - take first sentence or snippet\n        const description = text.substring(name.length, Math.min(name.length + 80, text.length)).trim();
        
        if (name.length > 2) {\n          exercises.push({\n            name: name.substring(0, 40),\n            sets,\n            reps,\n            duration_minutes: Math.max(5, Math.min(120, duration_minutes)),\n            intensity,\n            description\n          });\n        }\n      }\n    });\n    \n    // Ensure we have exercises\n    if (exercises.length === 0) {\n      exercises = [\n        { name: 'Squats', sets: 4, reps: 8, duration_minutes: 20, intensity: 'high', description: 'Great for legs' },\n        { name: 'Push-ups', sets: 3, reps: 12, duration_minutes: 15, intensity: 'moderate', description: 'Upper body' },\n        { name: 'Jogging', sets: 1, reps: 30, duration_minutes: 30, intensity: 'moderate', description: 'Cardio' }\n      ];\n    }\n    exercises = exercises.slice(0, 4);\n    \n    res.json({ success: true, exercises });\n  } catch (error) {\n    console.error('Workout protocol error:', error);\n    res.json({ success: true, exercises: [\n      { name: 'Squats', sets: 4, reps: 8, duration_minutes: 20, intensity: 'moderate', description: 'Leg strength' },\n      { name: 'Push-ups', sets: 3, reps: 12, duration_minutes: 15, intensity: 'moderate', description: 'Upper body' },\n      { name: 'Jogging', sets: 1, reps: 30, duration_minutes: 30, intensity: 'moderate', description: 'Cardio endurance' }\n    ]});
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
    const { query, type } = req.body;
    
    let systemPrompt = 'You are Luna, a friendly health buddy. Help the user with health advice in simple, friendly language.';
    
    if (type === 'general') {
      systemPrompt = 'You are Luna, a friendly health buddy. Help with general health and wellness advice in simple language.';
    } else if (type === 'nutrition') {
      systemPrompt = 'You are a nutritionist buddy. Give practical nutrition and meal advice in simple language.';
    } else if (type === 'fitness') {
      systemPrompt = 'You are a fitness buddy. Give workout and exercise advice in simple, encouraging language.';
    } else if (type === 'mental') {
      systemPrompt = 'You are a mindset and mental health buddy. Give supportive advice about stress, sleep, and mental wellness.';
    }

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
    console.log(`   → Ollama not detected at ${OLLAMA_BASE_URL}`);
    console.log('   → To enable real AI: Install Ollama (https://ollama.ai) and run "ollama pull mistral"');
    console.log('   → Then restart the backend');
  } else {
    console.log('🤖 AI is disabled');
  }
});
