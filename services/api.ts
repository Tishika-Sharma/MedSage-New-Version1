
import { 
  AuthResponse, UserProfile, QueryResponse, HealthAnalytics, 
  WaterLog, MealLog, Medication, WorkoutLog, Conversation, 
  Appointment, Goal, CustomHabit, HealthDocument, LabMarker, ProtocolSchedule
} from '../types';

const BACKEND_URL = 'http://localhost:5001/api';

class ApiService {
  private static instance: ApiService;
  private token: string | null = null;

  private constructor() {
    // Load token from localStorage on init
    const savedToken = typeof window !== 'undefined' ? localStorage.getItem('medsage_token') : null;
    this.token = savedToken;
  }

  public static getInstance(): ApiService {
    if (!ApiService.instance) ApiService.instance = new ApiService();
    return ApiService.instance;
  }

  private getHeaders() {
    const headers: any = { 'Content-Type': 'application/json' };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  private async request(method: string, endpoint: string, data?: any): Promise<any> {
    try {
      const options: any = {
        method,
        headers: this.getHeaders(),
      };

      if (data) {
        options.body = JSON.stringify(data);
      }

      console.log(`[API] ${method} ${endpoint}`, data);
      
      const response = await fetch(`${BACKEND_URL}${endpoint}`, options);
      
      // Try to parse JSON response
      let responseData;
      try {
        responseData = await response.json();
      } catch (e) {
        // If JSON parsing fails, throw an error with the response status
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
      
      if (!response.ok) {
        console.error(`[API] Error ${response.status}:`, responseData);
        throw new Error(responseData.message || `API Error: ${response.status}`);
      }

      console.log(`[API] Success:`, responseData);
      return responseData;
    } catch (error: any) {
      console.error('[API] Request failed:', error);
      // Distinguish between network errors and other errors
      if (error instanceof TypeError) {
        throw new Error(`Connection failed: Unable to reach server at ${BACKEND_URL}. Make sure the backend is running.`);
      }
      throw error;
    }
  }

  // --- Auth & Profile ---

  async signup(data: any): Promise<AuthResponse> {
    try {
      const response = await this.request('POST', '/auth/signup', data);
      if (response.token) {
        this.token = response.token;
        localStorage.setItem('medsage_token', response.token);
      }
      return {
        success: response.success !== false,
        message: response.message || 'Signup successful',
        token: response.token || '',
        user_id: response.user_id || response._id || '',
        email: response.email || '',
        full_name: response.full_name || ''
      };
    } catch (error: any) {
      console.error('Signup error:', error);
      return {
        success: false,
        message: error.message || 'Signup failed. Please check your connection and try again.',
        user_id: '',
        email: '',
        full_name: ''
      };
    }
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.request('POST', '/auth/login', { email, password });
    if (response.token) {
      this.token = response.token;
      localStorage.setItem('medsage_token', response.token);
    }
    return response;
  }

  async sendOTP(email: string): Promise<any> {
    return await this.request('POST', '/auth/send-otp', { email });
  }

  async verifyOTP(email: string, otp: string): Promise<AuthResponse> {
    const response = await this.request('POST', '/auth/verify-otp', { email, otp });
    if (response.token) {
      this.token = response.token;
      localStorage.setItem('medsage_token', response.token);
    }
    return response;
  }

  async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      const response = await this.request('GET', '/profile');
      console.log('[API] Profile response:', response);
      return response.profile || null;
    } catch (error: any) {
      console.error('[API] Profile fetch error:', error);
      return null;
    }
  }

  async saveProfile(userId: string, profile: UserProfile): Promise<boolean> {
    const response = await this.request('PUT', '/profile', profile);
    return response.success;
  }

  // --- Health Intelligence ---

  async getConsultation(userId: string, query: string, type: string = 'general', userProfile?: UserProfile | null): Promise<any> {
    // Include profile context in the consultation request for personalized responses
    const consultationData: any = { query, type };
    if (userProfile) {
      consultationData.profile = {
        full_name: userProfile.full_name,
        age: userProfile.personal_info.age,
        gender: userProfile.personal_info.gender,
        health_goal: userProfile.personal_info.health_goal,
        weight_kg: userProfile.personal_info.weight_kg,
        height_cm: userProfile.personal_info.height_cm,
        blood_type: userProfile.personal_info.blood_type,
        medical_history: userProfile.medical_history,
        lifestyle: userProfile.lifestyle
      };
    }
    const response = await this.request('POST', '/consultation', consultationData);
    // Transform response to include 'answer' property that ChatView expects
    return {
      success: response.success,
      answer: response.conversation?.response || '',
      conversation: response.conversation
    };
  }

  async getHistory(userId: string): Promise<Conversation[]> {
    const response = await this.request('GET', '/consultation/history?limit=50');
    return response.conversations || [];
  }

  async analyzeTrends(userId: string): Promise<HealthAnalytics> {
    return {
      healthScore: 88,
      summary: "Your biological markers are trending toward optimization.",
      metrics: [
        { category: 'Physical', score: 92, status: 'optimal', history: [80, 85, 92] },
        { category: 'Cognitive', score: 84, status: 'improving', history: [70, 75, 84] }
      ],
      chartData: [],
      futurePredictions: { trend: 'improving', riskAlerts: [], predictionText: "Peak performance predicted for tomorrow morning." }
    };
  }

  // --- Logs & Records ---

  async logWater(userId: string, amount: number): Promise<void> {
    await this.request('POST', '/water', { amount });
  }

  async getWaterToday(userId: string): Promise<WaterLog> {
    const response = await this.request('GET', '/water');
    const log = response.log || { total_ml: 0, target_ml: 2000, entries: [] };
    return {
      date: new Date().toISOString().split('T')[0],
      total_ml: log.total_ml || 0,
      target_ml: 2000,
      entries: log.entries || [],
      glasses_8oz: Math.round((log.total_ml || 0) / 237),
    };
  }

  async logMeal(userId: string, meal: any): Promise<void> {
    await this.request('POST', '/meals', meal);
  }

  async getMealsToday(userId: string): Promise<MealLog[]> {
    const response = await this.request('GET', '/meals');
    return response.meals || [];
  }

  async getMealRecommendations(userId: string, request: string, userProfile?: UserProfile | null, dietType?: string, ingredients?: string[], mealPreferences?: any): Promise<any[]> {
    const profile = userProfile || await this.getProfile(userId);
    const context = request || 'Generate healthy meal recommendations';
    
    // Pass mealPreferences directly to backend if available
    const response = await this.request('POST', '/meals/plan', { 
      context, 
      preferences: mealPreferences || {}, 
      ingredients: ingredients || [],
      dietType 
    });
    // Transform meals to have consistent structure
    const meals = response.meals || [];
    return meals.map((meal: any) => ({
      name: meal.name,
      kcal: meal.calories || meal.kcal,
      calories: meal.calories || meal.kcal,
      type: meal.type || 'meal',
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat
    }));
  }

  async saveMealPreferences(userId: string, preferences: any): Promise<any> {
    const response = await this.request('POST', '/meal-preferences', preferences);
    return response.preferences || {};
  }

  async getMealPreferences(userId: string): Promise<any> {
    const response = await this.request('GET', '/meal-preferences');
    return response.preferences || {};
  }

  async getMealRecipe(userId: string, mealName: string, dietType?: string): Promise<any> {
    const response = await this.request('POST', '/meal-recipe', { mealName, dietType });
    return response.recipe || {
      mealName,
      ingredients: ['Prepare ingredients to your preference'],
      instructions: ['Cook according to your preferred method'],
      cookingTime: 30,
      difficulty: 'Medium',
      tips: 'Adjust seasonings to taste'
    };
  }

  async getWorkoutSuggestions(userId: string, frequency: string, location: string = 'home', equipment: string[] = ['bodyweight'], availableTime: number = 30): Promise<any[]> {
    const profile = await this.getProfile(userId);
    const goal = profile?.personal_info?.health_goal || 'general fitness';
    const equipmentStr = equipment.join(', ');
    const response = await this.request('POST', '/workouts/protocol', { goal, environment: location, equipment: equipmentStr, availableTime });
    // Transform exercises to have consistent structure for frontend
    const exercises = response.exercises || [];
    return exercises.map((exercise: any) => ({
      text: exercise.name,
      type: exercise.description || 'Exercise',
      duration: exercise.duration_minutes || 30,
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      intensity: exercise.intensity,
      description: exercise.description,
      form_tip: exercise.form_tip,
      breathing_pattern: exercise.breathing_pattern,
      progression_strategy: exercise.progression_strategy,
      engagement_tips: exercise.engagement_tips
    }));
  }

  async getWorkoutProtocol(userId: string, goal: string = 'general fitness', location: string = 'home', equipment: string[] = ['bodyweight'], availableTime: number = 30, fitnessLevel: string = 'intermediate', injuries: string = ''): Promise<any> {
    const response = await this.request('POST', '/workouts/protocol', { goal, environment: location, equipment: equipment.join(', '), availableTime, fitnessLevel, injuries });
    return response;
  }

  async logWorkout(userId: string, workout: any): Promise<void> {
    await this.request('POST', '/workouts', workout);
  }

  async getWorkouts(userId: string): Promise<WorkoutLog[]> {
    const response = await this.request('GET', '/workouts');
    return response.workouts || [];
  }

  async getMedications(userId: string): Promise<Medication[]> {
    const response = await this.request('GET', '/medications');
    return response.medications || [];
  }

  async addMedication(userId: string, m: any): Promise<void> {
    await this.request('POST', '/medications', m);
  }

  async removeMedication(userId: string, id: string): Promise<void> {
    // Backend doesn't have delete endpoint yet, but we'll add it
    // For now, this will be handled when we expand the backend
    console.log('Remove medication:', id);
  }

  async getSupplementTips(userId: string): Promise<string> {
    const meds = await this.getMedications(userId);
    const response = await this.request('POST', '/consultation', { 
      query: `Review supplement stack: ${JSON.stringify(meds)}`,
      type: 'supplement'
    });
    return response.conversation?.response || 'Check your supplement intake.';
  }

  async getDocuments(userId: string): Promise<HealthDocument[]> {
    const response = await this.request('GET', '/documents');
    return response.documents || [];
  }

  async uploadDocument(userId: string, file: any, base64: string): Promise<void> {
    await this.request('POST', '/documents', {
      name: file.name,
      type: file.type,
      size: file.size,
      mimeType: file.type,
      data: base64,
    });
  }

  async deleteDocument(userId: string, id: string): Promise<void> {
    // To be implemented in backend
    console.log('Delete document:', id);
  }

  async getGoals(userId: string): Promise<Goal[]> {
    const response = await this.request('GET', '/goals');
    return response.goals || [];
  }

  async createGoal(userId: string, goalData: any): Promise<void> {
    await this.request('POST', '/goals', goalData);
  }

  async updateGoalProgress(userId: string, goalId: string, value: number): Promise<void> {
    // To be implemented in backend
    console.log('Update goal progress:', goalId, value);
  }

  async deleteGoal(userId: string, goalId: string): Promise<void> {
    // To be implemented in backend
    console.log('Delete goal:', goalId);
  }

  async getGoalStrategy(goal: Goal): Promise<string> {
    const response = await this.request('POST', '/consultation', {
      query: `Provide a strategy for: ${JSON.stringify(goal)}`,
      type: 'goal'
    });
    return response.conversation?.response || 'Keep working toward your goal!';
  }

  async getGlobalGoalInsight(userId: string): Promise<string> {
    const goals = await this.getGoals(userId);
    const response = await this.request('POST', '/consultation', {
      query: `Review goals: ${JSON.stringify(goals)}`,
      type: 'goals'
    });
    return response.conversation?.response || 'Great goals ahead!';
  }

  async getDailyProtocol(userId: string): Promise<ProtocolSchedule[]> {
    const defaults: ProtocolSchedule[] = [
      { id: '1', time: "08:00 AM", activity: "Magnesium & Morning Sun", category: 'supplement', is_completed: false },
      { id: '2', time: "01:00 PM", activity: "High-Protein Metabolic Fuel", category: 'meal', is_completed: false },
      { id: '3', time: "05:00 PM", activity: "Resistance Protocol", category: 'exercise', is_completed: false }
    ];
    return defaults;
  }

  async updateProtocolStatus(userId: string, id: string, status: boolean): Promise<void> {
    console.log('Update protocol status:', id, status);
  }

  async markAllProtocolCompleted(userId: string): Promise<void> {
    console.log('Mark all protocol completed');
  }

  async generateHealthSummaryReport(userId: string): Promise<string> {
    const response = await this.request('POST', '/consultation', {
      query: 'Generate daily health summary report',
      type: 'report'
    });
    return response.conversation?.response || 'Keep up the good work!';
  }

  async addCustomRoutineItem(userId: string, item: any): Promise<void> {
    console.log('Add custom routine item:', item);
  }

  async getWomensHealthInsight(userId: string): Promise<string> {
    const response = await this.request('POST', '/consultation', {
      query: 'Provide women health insights',
      type: 'womens_health'
    });
    return response.conversation?.response || 'Take care of yourself!';
  }

  async getMensHealthInsight(userId: string): Promise<string> {
    const response = await this.request('POST', '/consultation', {
      query: 'Provide men health insights',
      type: 'mens_health'
    });
    return response.conversation?.response || 'Stay strong!';
  }

  // ===== NEW: COMPREHENSIVE AI-POWERED INSIGHTS =====

  async getHealthInsights(userId: string): Promise<string> {
    try {
      const response = await this.request('GET', '/health-insights');
      return response.insights || 'Unable to generate insights. Please complete your profile.';
    } catch (error: any) {
      console.error('Error fetching health insights:', error);
      return 'Unable to generate insights right now. Try again later.';
    }
  }

  async getCyclePredictions(userId: string): Promise<string> {
    try {
      const response = await this.request('GET', '/cycle-predictions');
      return response.predictions || 'Unable to generate predictions.';
    } catch (error: any) {
      console.error('Error fetching cycle predictions:', error);
      return 'Cycle predictions not available.';
    }
  }

  async getWorkoutRecommendations(userId: string): Promise<string> {
    try {
      const response = await this.request('GET', '/recommendations/workout');
      return response.recommendations || 'Unable to generate workout recommendations.';
    } catch (error: any) {
      console.error('Error fetching workout recommendations:', error);
      return 'Workout recommendations not available.';
    }
  }

  async getNutritionRecommendations(userId: string): Promise<string> {
    try {
      const response = await this.request('GET', '/recommendations/nutrition');
      return response.recommendations || 'Unable to generate nutrition recommendations.';
    } catch (error: any) {
      console.error('Error fetching nutrition recommendations:', error);
      return 'Nutrition recommendations not available.';
    }
  }

  async getSleepRecommendations(userId: string): Promise<string> {
    try {
      const response = await this.request('GET', '/recommendations/sleep');
      return response.recommendations || 'Unable to generate sleep recommendations.';
    } catch (error: any) {
      console.error('Error fetching sleep recommendations:', error);
      return 'Sleep recommendations not available.';
    }
  }

  async getWomensHealthAdvancedInsight(userId: string): Promise<string> {
    try {
      const response = await this.request('GET', '/womens-health-insight');
      return response.insight || 'Advanced insights not available.';
    } catch (error: any) {
      console.error('Error fetching womens health insight:', error);
      return 'Unable to generate womens health insights.';
    }
  }

  async getLabMarkers(userId: string): Promise<LabMarker[]> {
    return [];
  }

  async addLabMarker(userId: string, marker: any): Promise<void> {
    console.log('Add lab marker:', marker);
  }

  async deleteLabMarker(userId: string, id: string): Promise<void> {
    console.log('Delete lab marker:', id);
  }

  async getCustomHabits(userId: string): Promise<CustomHabit[]> {
    return [
      { id: 'h1', name: 'Cold Plunge', icon: '❄️' },
      { id: 'h2', name: 'Zone 2 Cardio', icon: '🫀' },
      { id: 'h3', name: 'Deep Work', icon: '🧠' }
    ];
  }

  async getHabitsByDate(userId: string, date: string): Promise<string[]> {
    const response = await this.request('GET', '/habits');
    return response.habits?.filter((h: any) => h.date === date).map((h: any) => h.habit) || [];
  }

  async logHabit(userId: string, habitId: string, isCompleted: boolean): Promise<void> {
    if (isCompleted) {
      await this.request('POST', '/habits', { habit: habitId });
    }
  }

  async getHabitInsights(userId: string): Promise<string> {
    const response = await this.request('POST', '/consultation', {
      query: 'Provide habit insights',
      type: 'habits'
    });
    return response.conversation?.response || 'Keep building great habits!';
  }

  async getAppointments(userId: string): Promise<Appointment[]> {
    const response = await this.request('GET', '/appointments');
    return response.appointments || [];
  }

  async addAppointment(userId: string, appt: any): Promise<void> {
    await this.request('POST', '/appointments', appt);
  }

  // --- Database Status ---

  async getDBStatus(): Promise<any> {
    try {
      return await this.request('GET', '/db-status');
    } catch (error) {
      console.error('Failed to fetch DB status:', error);
      return { success: false, message: 'Unable to fetch database status' };
    }
  }
}

export const api = ApiService.getInstance();
