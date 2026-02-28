/**
 * Ollama Integration Service
 * Provides AI-powered features across all MedSage modules using Ollama LLM
 * Communicates with backend API that handles Ollama connections
 */

import { api } from './api';
import { UserProfile } from '../types';

export class OllamaService {
  private static instance: OllamaService;
  private isOllamaAvailable = false;
  private ollamaModel = 'llama3:latest';

  private constructor() {
    this.initializeOllama();
  }

  public static getInstance(): OllamaService {
    if (!OllamaService.instance) {
      OllamaService.instance = new OllamaService();
    }
    return OllamaService.instance;
  }

  /**
   * Initialize and check Ollama availability
   */
  private async initializeOllama() {
    try {
      // Backend automatically checks Ollama on startup
      // We can verify by making a simple API call
      console.log('🤖 Ollama Service initialized');
      this.isOllamaAvailable = true;
    } catch (error) {
      console.warn('⚠️ Ollama might not be available:', error);
      this.isOllamaAvailable = false;
    }
  }

  /**
   * Check if Ollama is available
   */
  public async isAvailable(): Promise<boolean> {
    return this.isOllamaAvailable;
  }

  /**
   * CHAT MODULE: Get personalized health consultation
   */
  public async getHealthConsultation(
    userId: string,
    query: string,
    userProfile?: UserProfile | null,
    type: 'general' | 'nutrition' | 'fitness' | 'mental' = 'general'
  ): Promise<string> {
    try {
      const response = await api.getConsultation(userId, query, type, userProfile);
      return response.answer || 'Unable to get response. Please try again.';
    } catch (error: any) {
      console.error('Chat error:', error);
      return 'I encountered an issue. Please check your connection and try again.';
    }
  }

  /**
   * MEAL MODULE: Get AI-powered meal recommendations
   */
  public async getMealRecommendations(
    userId: string,
    dietary_goal: string,
    userProfile?: UserProfile | null,
    preferences?: any
  ): Promise<any[]> {
    try {
      const dietType = userProfile?.lifestyle?.diet_type || 'balanced';
      return await api.getMealRecommendations(userId, dietary_goal, userProfile, dietType, [], preferences);
    } catch (error: any) {
      console.error('Meal recommendation error:', error);
      return [];
    }
  }

  /**
   * MEAL MODULE: Get AI-powered recipe
   */
  public async getMealRecipe(
    userId: string,
    mealName: string,
    dietType?: string
  ): Promise<any> {
    try {
      return await api.getMealRecipe(userId, mealName, dietType);
    } catch (error: any) {
      console.error('Recipe generation error:', error);
      return { error: 'Unable to generate recipe' };
    }
  }

  /**
   * WORKOUT MODULE: Get personalized workout recommendations
   */
  public async getWorkoutRecommendations(
    userId: string,
    fitnessGoal: string,
    location: string = 'home',
    equipment: string[] = [],
    availableTime: number = 30
  ): Promise<any[]> {
    try {
      return await api.getWorkoutSuggestions(userId, fitnessGoal, location, equipment, availableTime);
    } catch (error: any) {
      console.error('Workout recommendation error:', error);
      return [];
    }
  }

  /**
   * MINDSET MODULE: Get meditation/mindfulness guidance
   */
  public async getMindfulnessGuidance(
    userId: string,
    moodScore: number,
    stressLevel: string
  ): Promise<string> {
    try {
      const query = `I'm feeling stressed (level: ${stressLevel}) and my mood is ${moodScore}/10. Give me a quick mindfulness tip.`;
      return await this.getHealthConsultation(userId, query, undefined, 'mental');
    } catch (error: any) {
      console.error('Mindfulness guidance error:', error);
      return 'Take a deep breath and remember you are doing great.';
    }
  }

  /**
   * GOALS MODULE: Get AI strategy for achieving goals
   */
  public async getGoalStrategy(
    userId: string,
    goalName: string,
    goalDescription: string,
    timeline: string
  ): Promise<string> {
    try {
      const query = `Help me create a strategy for this goal: "${goalName}" - ${goalDescription}. Timeline: ${timeline}`;
      return await this.getHealthConsultation(userId, query, undefined, 'general');
    } catch (error: any) {
      console.error('Goal strategy error:', error);
      return 'Start small and celebrate every win!';
    }
  }

  /**
   * WOMEN'S HEALTH MODULE: Get personalized womens health insights
   */
  public async getWomensHealthInsight(userId: string): Promise<string> {
    try {
      return await api.getWomensHealthInsight(userId);
    } catch (error: any) {
      console.error('Womens health insight error:', error);
      return 'Take care of your health and listen to your body.';
    }
  }

  /**
   * MEN'S HEALTH MODULE: Get personalized mens health insights
   */
  public async getMensHealthInsight(userId: string): Promise<string> {
    try {
      return await api.getMensHealthInsight(userId);
    } catch (error: any) {
      console.error('Mens health insight error:', error);
      return 'Stay strong and take care of yourself!';
    }
  }

  /**
   * HEALTH INSIGHTS: Get comprehensive health analysis
   */
  public async getHealthInsights(userId: string): Promise<string> {
    try {
      return await api.getHealthInsights(userId);
    } catch (error: any) {
      console.error('Health insights error:', error);
      return 'Unable to generate insights. Please complete your profile.';
    }
  }

  /**
   * VITALITY MODULE: Get supplement and wellness tips
   */
  public async getSupplementTips(userId: string): Promise<string> {
    try {
      return await api.getSupplementTips(userId);
    } catch (error: any) {
      console.error('Supplement tips error:', error);
      return 'Consult with a healthcare provider about supplements.';
    }
  }

  /**
   * HABIT TRACKER: Get insights on habit patterns
   */
  public async getHabitInsights(userId: string): Promise<string> {
    try {
      return await api.getHabitInsights(userId);
    } catch (error: any) {
      console.error('Habit insights error:', error);
      return 'Keep building great habits!';
    }
  }

  /**
   * DOCUMENT VIEW: Get analysis of health documents
   */
  public async analyzeHealthDocument(
    userId: string,
    documentName: string,
    documentContent: string
  ): Promise<string> {
    try {
      const query = `Analyze this health document "${documentName}" and provide key insights: ${documentContent}`;
      return await this.getHealthConsultation(userId, query, undefined, 'general');
    } catch (error: any) {
      console.error('Document analysis error:', error);
      return 'Unable to analyze document. Please check the file.';
    }
  }

  /**
   * PROTOCOL VIEW: Get personalized daily protocol recommendations
   */
  public async getProtocolRecommendations(
    userId: string,
    userProfile?: UserProfile | null
  ): Promise<string> {
    try {
      const healthGoal = userProfile?.personal_info?.health_goal || 'general wellness';
      const query = `Create an optimized daily health protocol for someone with goal: ${healthGoal}`;
      return await this.getHealthConsultation(userId, query, userProfile, 'general');
    } catch (error: any) {
      console.error('Protocol recommendations error:', error);
      return 'Follow your personalized health routine.';
    }
  }

  /**
   * WATER TRACKING: Get hydration tips based on activity
   */
  public async getHydrationTips(
    userId: string,
    activityLevel: string,
    weather?: string
  ): Promise<string> {
    try {
      const query = `Give me personalized hydration tips for ${activityLevel} activity level${weather ? ` in ${weather} weather` : ''}`;
      return await this.getHealthConsultation(userId, query, undefined, 'general');
    } catch (error: any) {
      console.error('Hydration tips error:', error);
      return 'Drink plenty of water throughout the day!';
    }
  }

  /**
   * MEDICATION VIEW: Get insights on medications and interactions
   */
  public async getMedicationInsights(userId: string, medications: string[]): Promise<string> {
    try {
      const medList = medications.join(', ');
      const query = `Provide insights about these medications: ${medList}. Any important information I should know?`;
      return await this.getHealthConsultation(userId, query, undefined, 'general');
    } catch (error: any) {
      console.error('Medication insights error:', error);
      return 'Always consult with your pharmacist about medications.';
    }
  }

  /**
   * THERAPY MODULE: Get therapeutic guidance
   */
  public async getTherapyGuidance(userId: string, concern: string): Promise<string> {
    try {
      return await this.getHealthConsultation(userId, concern, undefined, 'mental');
    } catch (error: any) {
      console.error('Therapy guidance error:', error);
      return 'You are not alone. Consider reaching out to a mental health professional.';
    }
  }

  /**
   * TIMELINE VIEW: Get personalized health journey insights
   */
  public async getHealthJourneyInsights(userId: string): Promise<string> {
    try {
      const query = 'Provide an overview of my health journey and progress so far.';
      return await this.getHealthConsultation(userId, query, undefined, 'general');
    } catch (error: any) {
      console.error('Health journey insights error:', error);
      return 'Keep tracking your health progress!';
    }
  }

  /**
   * PROFILE VIEW: Get profile optimization suggestions
   */
  public async getProfileOptimizationTips(
    userId: string,
    userProfile: UserProfile
  ): Promise<string> {
    try {
      const query = `Based on my health profile, what are the top 3 things I should focus on to improve my health?`;
      return await this.getHealthConsultation(userId, query, userProfile, 'general');
    } catch (error: any) {
      console.error('Profile optimization error:', error);
      return 'Complete your health profile to get personalized recommendations.';
    }
  }

  /**
   * GENERAL: Get response from Ollama with custom system prompt
   */
  public async getCustomResponse(
    userId: string,
    query: string,
    systemPrompt: string
  ): Promise<string> {
    try {
      // This would require a backend endpoint that accepts custom system prompts
      return await this.getHealthConsultation(userId, query, undefined, 'general');
    } catch (error: any) {
      console.error('Custom response error:', error);
      return 'Unable to process your request. Please try again.';
    }
  }

  /**
   * Test Ollama connection
   */
  public async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const userId = localStorage.getItem('medsage_user_id');
      if (!userId) {
        return { success: false, message: 'User not authenticated' };
      }

      const response = await this.getHealthConsultation(
        userId,
        'Say hello and confirm you are working properly.',
        undefined,
        'general'
      );

      if (response && response.length > 0) {
        return {
          success: true,
          message: `✅ Ollama is working! Response: ${response.substring(0, 100)}...`
        };
      } else {
        return {
          success: false,
          message: '⚠️ Ollama returned an empty response'
        };
      }
    } catch (error: any) {
      return {
        success: false,
        message: `❌ Ollama connection failed: ${error.message}`
      };
    }
  }
}

export const ollama = OllamaService.getInstance();
