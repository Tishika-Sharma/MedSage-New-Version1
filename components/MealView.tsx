import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { MealLog, UserProfile, MealPreferences } from '../types';
import { Button } from './Button';

// Meal Preferences Editor Component
const MealPreferencesEditor: React.FC<{
  initialPreferences: MealPreferences | null;
  onSave: (prefs: MealPreferences) => Promise<void>;
  isSaving: boolean;
}> = ({ initialPreferences, onSave, isSaving }) => {
  const [prefs, setPrefs] = useState<MealPreferences>(initialPreferences || {});

  const updateArrayField = (field: string, items: string[]) => {
    setPrefs({ ...prefs, [field]: items });
  };

  const handleSave = async () => {
    await onSave(prefs);
  };

  return (
    <div className="space-y-6">
      {/* Allergies */}
      <div>
        <label className="text-sm font-bold text-slate-700 mb-2 block">🚫 Allergies (comma-separated)</label>
        <input
          type="text"
          value={(prefs.allergies || []).join(', ')}
          onChange={(e) => updateArrayField('allergies', e.target.value.split(',').map(x => x.trim()).filter(x => x))}
          className="w-full p-3 bg-white rounded-lg border-2 border-slate-300 focus:border-emerald-400 outline-none text-sm"
          placeholder="e.g. peanuts, shellfish, dairy"
        />
      </div>

      {/* Dislikes */}
      <div>
        <label className="text-sm font-bold text-slate-700 mb-2 block">👎 Disliked Ingredients</label>
        <input
          type="text"
          value={(prefs.dislikes || []).join(', ')}
          onChange={(e) => updateArrayField('dislikes', e.target.value.split(',').map(x => x.trim()).filter(x => x))}
          className="w-full p-3 bg-white rounded-lg border-2 border-slate-300 focus:border-emerald-400 outline-none text-sm"
          placeholder="e.g. mushrooms, cilantro, olives"
        />
      </div>

      {/* Favorite Ingredients */}
      <div>
        <label className="text-sm font-bold text-slate-700 mb-2 block">❤️ Favorite Ingredients</label>
        <input
          type="text"
          value={(prefs.favourite_ingredients || []).join(', ')}
          onChange={(e) => updateArrayField('favourite_ingredients', e.target.value.split(',').map(x => x.trim()).filter(x => x))}
          className="w-full p-3 bg-white rounded-lg border-2 border-slate-300 focus:border-emerald-400 outline-none text-sm"
          placeholder="e.g. salmon, broccoli, garlic"
        />
      </div>

      {/* Preferred Cuisines */}
      <div>
        <label className="text-sm font-bold text-slate-700 mb-2 block">🌍 Preferred Cuisines</label>
        <input
          type="text"
          value={(prefs.preferred_cuisines || []).join(', ')}
          onChange={(e) => updateArrayField('preferred_cuisines', e.target.value.split(',').map(x => x.trim()).filter(x => x))}
          className="w-full p-3 bg-white rounded-lg border-2 border-slate-300 focus:border-emerald-400 outline-none text-sm"
          placeholder="e.g. Indian, Mediterranean, Asian"
        />
      </div>

      {/* Spice Level */}
      <div>
        <label className="text-sm font-bold text-slate-700 mb-2 block">🌶️ Spice Level</label>
        <select
          value={prefs.spice_level || 'medium'}
          onChange={(e) => setPrefs({ ...prefs, spice_level: e.target.value as any })}
          className="w-full p-3 bg-white rounded-lg border-2 border-slate-300 focus:border-emerald-400 outline-none text-sm"
        >
          <option value="mild">Mild (No spice)</option>
          <option value="medium">Medium</option>
          <option value="hot">Hot</option>
          <option value="very_hot">Very Hot</option>
        </select>
      </div>

      {/* Cooking Time */}
      <div>
        <label className="text-sm font-bold text-slate-700 mb-2 block">⏱️ Max Cooking Time (minutes)</label>
        <input
          type="number"
          value={prefs.cooking_time_max_minutes || 30}
          onChange={(e) => setPrefs({ ...prefs, cooking_time_max_minutes: parseInt(e.target.value) })}
          className="w-full p-3 bg-white rounded-lg border-2 border-slate-300 focus:border-emerald-400 outline-none text-sm"
          min="5"
          max="120"
        />
      </div>

      {/* Preferred Cooking Methods */}
      <div>
        <label className="text-sm font-bold text-slate-700 mb-2 block">👨‍🍳 Preferred Cooking Methods</label>
        <input
          type="text"
          value={(prefs.preferred_cooking_methods || []).join(', ')}
          onChange={(e) => updateArrayField('preferred_cooking_methods', e.target.value.split(',').map(x => x.trim()).filter(x => x))}
          className="w-full p-3 bg-white rounded-lg border-2 border-slate-300 focus:border-emerald-400 outline-none text-sm"
          placeholder="e.g. grilled, baked, steamed, raw"
        />
      </div>

      {/* Daily Calorie Target */}
      <div>
        <label className="text-sm font-bold text-slate-700 mb-2 block">🔥 Target Daily Calories</label>
        <input
          type="number"
          value={prefs.target_daily_calories || 2000}
          onChange={(e) => setPrefs({ ...prefs, target_daily_calories: parseInt(e.target.value) })}
          className="w-full p-3 bg-white rounded-lg border-2 border-slate-300 focus:border-emerald-400 outline-none text-sm"
          min="1000"
          max="5000"
          step="100"
        />
      </div>

      {/* Avoid Meal Repetition */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="avoid-repetition"
          checked={prefs.dislike_meal_repetition || false}
          onChange={(e) => setPrefs({ ...prefs, dislike_meal_repetition: e.target.checked })}
          className="w-5 h-5 accent-emerald-600 cursor-pointer"
        />
        <label htmlFor="avoid-repetition" className="text-sm font-bold text-slate-700 cursor-pointer">
          Avoid meal repetition (don't recommend meals from past week)
        </label>
      </div>

      {/* Budget Conscious */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="budget-conscious"
          checked={prefs.budget_conscious || false}
          onChange={(e) => setPrefs({ ...prefs, budget_conscious: e.target.checked })}
          className="w-5 h-5 accent-emerald-600 cursor-pointer"
        />
        <label htmlFor="budget-conscious" className="text-sm font-bold text-slate-700 cursor-pointer">
          Budget-conscious (prefer affordable ingredients)
        </label>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={isSaving}
        className="w-full px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-lg transition-all disabled:opacity-50"
      >
        {isSaving ? '💾 Saving...' : '💾 Save Preferences'}
      </button>
    </div>
  );
};


export const MealView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [mealPreferences, setMealPreferences] = useState<MealPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLogging, setIsLogging] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [aiMeals, setAiMeals] = useState<any[]>([]);
  const [buddyName, setBuddyName] = useState('Luna');
  const [userRequest, setUserRequest] = useState('');
  const [resultsGenerated, setResultsGenerated] = useState(false);
  const [showPreferencesEditor, setShowPreferencesEditor] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);
  
  // Recipe management
  const [expandedRecipes, setExpandedRecipes] = useState<{[key: string]: boolean}>({});
  const [recipes, setRecipes] = useState<{[key: string]: any}>({});
  const [loadingRecipes, setLoadingRecipes] = useState<{[key: string]: boolean}>({});
  
  // Diet & Ingredients
  const [selectedDiet, setSelectedDiet] = useState<string>('');
  const [availableIngredients, setAvailableIngredients] = useState<string[]>([]);
  const [ingredientInput, setIngredientInput] = useState('');

  const dietOptions = [
    { id: 'veg', label: 'Vegetarian', icon: '🥦' },
    { id: 'non-veg', label: 'Non-Vegetarian', icon: '🍗' },
    { id: 'vegan', label: 'Vegan', icon: '🌱' },
    { id: 'keto', label: 'Keto', icon: '🥑' },
    { id: 'paleo', label: 'Paleo', icon: '🥩' },
    { id: 'pescatarian', label: 'Pescatarian', icon: '🐟' }
  ];

  // Diet-appropriate fallback meals
  const getFallbackMeals = (diet: string) => {
    const mealsByDiet: {[key: string]: any[]} = {
      'veg': [
        { name: 'Paneer Tikka Masala with Rice', kcal: 380, type: 'lunch', calories: 380, protein: 18, carbs: 45, fat: 12 },
        { name: 'Vegetable Stir-Fry with Tofu', kcal: 320, type: 'lunch', calories: 320, protein: 20, carbs: 30, fat: 10 },
        { name: 'Lentil Soup with Whole Grain Bread', kcal: 280, type: 'breakfast', calories: 280, protein: 15, carbs: 38, fat: 6 }
      ],
      'non-veg': [
        { name: 'Grilled Chicken Salad with Avocado', kcal: 380, type: 'lunch', calories: 380, protein: 35, carbs: 15, fat: 16 },
        { name: 'Salmon with Vegetables', kcal: 420, type: 'lunch', calories: 420, protein: 38, carbs: 20, fat: 18 },
        { name: 'Egg White Omelette with Toast', kcal: 280, type: 'breakfast', calories: 280, protein: 25, carbs: 20, fat: 8 }
      ],
      'vegan': [
        { name: 'Buddha Bowl with Chickpeas', kcal: 380, type: 'lunch', calories: 380, protein: 16, carbs: 50, fat: 12 },
        { name: 'Quinoa & Black Bean Salad', kcal: 350, type: 'lunch', calories: 350, protein: 15, carbs: 48, fat: 10 },
        { name: 'Smoothie Bowl with Almond Milk', kcal: 280, type: 'breakfast', calories: 280, protein: 10, carbs: 42, fat: 8 }
      ],
      'keto': [
        { name: 'Steak with Butter and Asparagus', kcal: 420, type: 'lunch', calories: 420, protein: 38, carbs: 8, fat: 28 },
        { name: 'Salmon with Hollandaise Sauce', kcal: 450, type: 'lunch', calories: 450, protein: 40, carbs: 5, fat: 32 },
        { name: 'Bacon and Eggs with Avocado', kcal: 380, type: 'breakfast', calories: 380, protein: 28, carbs: 6, fat: 28 }
      ],
      'paleo': [
        { name: 'Grilled Chicken Breast with Sweet Potato', kcal: 380, type: 'lunch', calories: 380, protein: 40, carbs: 28, fat: 10 },
        { name: 'Wild-Caught Fish with Vegetables', kcal: 360, type: 'lunch', calories: 360, protein: 38, carbs: 20, fat: 12 },
        { name: 'Eggs with Berries and Almonds', kcal: 320, type: 'breakfast', calories: 320, protein: 18, carbs: 22, fat: 18 }
      ],
      'pescatarian': [
        { name: 'Tuna Poke Bowl', kcal: 400, type: 'lunch', calories: 400, protein: 35, carbs: 30, fat: 14 },
        { name: 'Shrimp Pasta Primavera', kcal: 380, type: 'lunch', calories: 380, protein: 28, carbs: 42, fat: 10 },
        { name: 'Greek Yogurt with Granola', kcal: 280, type: 'breakfast', calories: 280, protein: 18, carbs: 35, fat: 8 }
      ]
    };
    
    return mealsByDiet[diet] || mealsByDiet['veg']; // Default to vegetarian
  };

  const [form, setForm] = useState({
    description: '',
    calories: 350,
    meal_type: 'breakfast' as any
  });

  const fetchData = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const [m, p, prefs] = await Promise.all([
      api.getMealsToday(userId), 
      api.getProfile(userId),
      api.getMealPreferences(userId)
    ]);
    setMeals(m);
    setProfile(p);
    setMealPreferences(prefs);
    setLoading(false);
  };

  const saveMealPreferences = async (updatedPrefs: MealPreferences) => {
    setSavingPreferences(true);
    try {
      const userId = localStorage.getItem('medsage_user_id') || '';
      await api.saveMealPreferences(userId, updatedPrefs);
      setMealPreferences(updatedPrefs);
      setShowPreferencesEditor(false);
      alert('✅ Meal preferences updated successfully!');
    } catch (e) {
      console.error('Error saving preferences:', e);
      alert('❌ Failed to save preferences');
    } finally {
      setSavingPreferences(false);
    }
  };

  const loadInitialRecommendations = async (diet?: string) => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    try {
      const dietType = diet || selectedDiet || profile?.lifestyle?.meal_preference || 'veg';
      const recs = await api.getMealRecommendations(userId, 'Generate healthy meal recommendations based on my preferences', profile, dietType, availableIngredients, mealPreferences);
      if (recs && recs.length > 0) {
        setAiMeals(recs);
        setResultsGenerated(true);
      } else {
        // Fallback if no recommendations returned
        setAiMeals(getFallbackMeals(dietType));
        setResultsGenerated(true);
      }
    } catch (e) {
      console.error('Failed to load initial meal recommendations:', e);
      // Fallback to diet-appropriate meals if API fails
      const dietType = diet || selectedDiet || profile?.lifestyle?.meal_preference || 'veg';
      setAiMeals(getFallbackMeals(dietType));
      setResultsGenerated(true);
    }
  };

  useEffect(() => { 
    fetchData();
    setBuddyName(localStorage.getItem('medsage_buddy_name') || 'Luna');
  }, []);

  useEffect(() => {
    if (profile) {
      // Initialize diet from profile if available
      const dietFromProfile = profile.lifestyle?.meal_preference || 'veg';
      setSelectedDiet(dietFromProfile);
      // Call loadInitialRecommendations immediately with the diet type
      loadInitialRecommendations(dietFromProfile);
    }
  }, [profile?.womens_health_data?.cycle_length]);

  const addIngredient = () => {
    if (!ingredientInput.trim()) return;
    if (!availableIngredients.includes(ingredientInput.trim())) {
      setAvailableIngredients([...availableIngredients, ingredientInput.trim()]);
    }
    setIngredientInput('');
  };

  const removeIngredient = (index: number) => {
    setAvailableIngredients(availableIngredients.filter((_, i) => i !== index));
  };

  const handleLog = async (overridden?: any) => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const data = overridden || {
      ...form,
      date: new Date().toISOString().split('T')[0]
    };
    setIsLogging(true);
    await api.logMeal(userId, data);
    await fetchData();
    setIsLogging(false);
    setForm({ description: '', calories: 350, meal_type: 'breakfast' });
  };

  const toggleRecipe = async (mealName: string) => {
    const key = mealName;
    
    if (expandedRecipes[key]) {
      setExpandedRecipes({ ...expandedRecipes, [key]: false });
    } else {
      // Fetch recipe if not already loaded
      if (!recipes[key]) {
        setLoadingRecipes({ ...loadingRecipes, [key]: true });
        const userId = localStorage.getItem('medsage_user_id') || '';
        try {
          const dietType = selectedDiet || profile?.lifestyle?.meal_preference || '';
          const recipe = await api.getMealRecipe(userId, mealName, dietType);
          setRecipes({ ...recipes, [key]: recipe });
        } catch (e) {
          console.error('Error fetching recipe:', e);
          setRecipes({ ...recipes, [key]: { 
            mealName,
            ingredients: ['Error loading recipe'],
            instructions: ['Please try again'],
            cookingTime: 30,
            difficulty: 'Medium',
            tips: 'Contact support if issue persists'
          }});
        }
        setLoadingRecipes({ ...loadingRecipes, [key]: false });
      }
      setExpandedRecipes({ ...expandedRecipes, [key]: true });
    }
  };

  const handleAskLuna = async () => {
    if (!userRequest.trim()) return;
    setIsAsking(true);
    const userId = localStorage.getItem('medsage_user_id') || '';
    try {
      const dietType = selectedDiet || profile?.lifestyle?.meal_preference || '';
      const recs = await api.getMealRecommendations(userId, userRequest, profile, dietType, availableIngredients, mealPreferences);
      if (recs && recs.length > 0) {
        setAiMeals(recs);
        setResultsGenerated(true);
        setRecipes({}); // Clear old recipes
        setExpandedRecipes({}); // Reset recipe expansion
      } else {
        alert('Got no recommendations. Try asking differently!');
      }
      setUserRequest('');
    } catch (e) {
      console.error('Error getting meal recommendations:', e);
      // Fallback to diet-appropriate meals if API fails
      const dietType = selectedDiet || profile?.lifestyle?.meal_preference || 'veg';
      setAiMeals(getFallbackMeals(dietType));
      setResultsGenerated(true);
      setUserRequest('');
    } finally {
      setIsAsking(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-white"><div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <Layout activeTab="meals" onNavigate={onNavigate} onLogout={onLogout} title="Food & Meals">
      <div className="max-w-6xl mx-auto space-y-12 pb-40 animate-in fade-in">
        
        {/* Recommendation HUD */}
        <div className="space-y-8">
           <div className="flex items-center justify-between px-4">
              <h4 className="text-xl font-display font-black text-black">What should I eat?</h4>
              <div className="px-4 py-1 bg-sky-50 text-sky-600 rounded-full text-[10px] font-black uppercase tracking-widest">Powered by {buddyName}</div>
           </div>
           
           {/* Unified Diet, Ingredients & Ask Luna */}
           <div className="glass-card p-10 rounded-[48px] bg-gradient-to-br from-white to-emerald-50/30 border-emerald-200 space-y-6 shadow-md">
              
              {/* Diet Type Selector */}
              <div>
                 <div className="flex items-center justify-between mb-3">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Select Diet Type</label>
                    {selectedDiet && (
                      <span className="text-[9px] font-black px-3 py-1 bg-emerald-500/20 text-emerald-700 rounded-full">
                        🎯 Using: {dietOptions.find(d => d.id === selectedDiet)?.label}
                      </span>
                    )}
                 </div>
                 <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                    {dietOptions.map((diet) => (
                      <button
                        key={diet.id}
                        onClick={() => {
                          setSelectedDiet(diet.id);
                          // Reload meals when diet changes
                          setTimeout(() => {
                            loadInitialRecommendations(diet.id);
                          }, 0);
                        }}
                        className={`p-3 rounded-xl text-center transition-all border-2 text-xs ${
                          selectedDiet === diet.id 
                            ? 'bg-emerald-500/30 border-emerald-600 text-emerald-800 font-black shadow-sm ring-2 ring-emerald-300/50' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-400 hover:bg-emerald-50/50'
                        }`}
                      >
                        <div className="text-lg mb-1">{diet.icon}</div>
                        <div className="font-bold text-[8px] leading-tight">{diet.label}</div>
                      </button>
                    ))}
                 </div>
              </div>

              {/* Meal Preferences Button */}
              <div className="flex justify-center">
                <button
                  onClick={() => setShowPreferencesEditor(!showPreferencesEditor)}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-sm transition-all"
                >
                  ⚙️ {mealPreferences ? 'Edit' : 'Set'} Meal Preferences
                </button>
              </div>

              {/* Meal Preferences Editor */}
              {showPreferencesEditor && (
                <div className="space-y-6 p-6 bg-slate-50 rounded-3xl border-2 border-slate-200">
                  <h3 className="text-lg font-black text-black mb-4">🎯 Personalize Your Meal Preferences</h3>
                  <MealPreferencesEditor 
                    initialPreferences={mealPreferences} 
                    onSave={saveMealPreferences}
                    isSaving={savingPreferences}
                  />
                </div>
              )}

              {/* Divider */}
              <div className="h-px bg-gradient-to-r from-transparent via-emerald-200 to-transparent"></div>

              {/* Available Ingredients */}
              <div>
                 <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3">Add Ingredients (Optional)</label>
                 <div className="flex gap-2 mb-3">
                    <input 
                      className="flex-1 p-4 bg-white rounded-2xl font-bold outline-none border-2 border-slate-100 focus:border-emerald-400 text-black transition-all" 
                      placeholder="e.g. Chicken, Spinach, Olive oil..."
                      value={ingredientInput}
                      onChange={(e) => setIngredientInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addIngredient()}
                    />
                    <button onClick={addIngredient} className="px-6 bg-emerald-600 text-white rounded-xl font-black text-xl hover:bg-emerald-700 transition-all shadow-sm">+</button>
                 </div>
                 {availableIngredients.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-3 bg-emerald-50/70 rounded-2xl border border-emerald-200">
                       {availableIngredients.map((ing, idx) => (
                         <div key={idx} className="px-3 py-1.5 bg-white text-emerald-700 rounded-lg text-xs font-bold border border-emerald-300 flex items-center gap-2 shadow-xs">
                           ✓ {ing}
                           <button onClick={() => removeIngredient(idx)} className="text-emerald-400 hover:text-rose-600 font-black text-sm">×</button>
                         </div>
                       ))}
                    </div>
                 )}
              </div>

              {/* Ask Luna Input */}
              <div>
                 <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3">Ask Luna</label>
                 <div className="flex flex-col md:flex-row gap-3">
                    <div className="flex-1 flex items-center gap-3">
                       <div className="w-12 h-12 bg-emerald-600/10 rounded-2xl flex items-center justify-center text-2xl shrink-0 border-2 border-emerald-300/50">🍲</div>
                       <input 
                         className="flex-1 p-4 bg-white rounded-xl font-bold outline-none border-2 border-slate-100 focus:border-emerald-400 focus:shadow-sm transition-all text-black" 
                         placeholder="'Quick lunch', 'High protein', 'Using what I have'..."
                         value={userRequest}
                         onChange={(e) => setUserRequest(e.target.value)}
                         onKeyDown={(e) => e.key === 'Enter' && handleAskLuna()}
                       />
                    </div>
                    <Button onClick={handleAskLuna} isLoading={isAsking} className="md:w-auto px-8 py-4 rounded-xl text-xs font-black shadow-lg whitespace-nowrap">Ask {buddyName}</Button>
                 </div>
                 {isAsking && (
                   <div className="mt-2 flex items-center gap-2 text-emerald-600 text-xs font-bold">
                     <div className="w-2 h-2 bg-emerald-600 rounded-full animate-pulse"></div>
                     Generating recommendations...
                   </div>
                 )}
              </div>
           </div>

           {/* Results Section */}
           {resultsGenerated ? (
             <>
               {aiMeals.length > 0 && (
                 <div className="space-y-4">
                   <div className="flex items-center justify-between px-4">
                     <h5 className="text-sm font-bold text-slate-600">✨ AI Recommendations from {buddyName}</h5>
                     <span className="text-xs font-black px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full">{aiMeals.length} meals</span>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {aiMeals.map((m, i) => {
                        const currentDiet = dietOptions.find(d => d.id === selectedDiet);
                        return (
                        <div key={i} className="glass-card p-8 rounded-[36px] flex flex-col justify-between group hover:border-emerald-400 border-2 transition-all bg-gradient-to-br from-white to-emerald-50/20 border-emerald-200 shadow-md hover:shadow-lg">
                           <div className="space-y-6">
                              <div className="flex items-start justify-between">
                                <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform text-emerald-600">🥗</div>
                                <span className="text-xs font-black px-2.5 py-1 bg-yellow-100 text-yellow-700 rounded-lg">#{i + 1}</span>
                              </div>
                              
                              <div>
                                <p className="font-black text-lg leading-tight text-black mb-2">{m.name}</p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                  <span className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-black uppercase text-slate-600 tracking-tighter capitalize">{m.type}</span>
                                  <span className="px-3 py-1 bg-sky-100 rounded-full text-[9px] font-black uppercase text-sky-700 tracking-tighter">{Math.round(m.kcal)} KCAL</span>
                                  {currentDiet && <span className="px-3 py-1 bg-emerald-100 rounded-full text-[9px] font-black uppercase text-emerald-700 tracking-tighter">{currentDiet.icon} {currentDiet.label}</span>}
                                </div>
                              </div>

                              {/* Macros Display */}
                              <div className="bg-white/60 rounded-2xl p-4 border border-slate-200">
                                <div className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-3">NUTRITIONAL INFO</div>
                                <div className="grid grid-cols-3 gap-3">
                                  <div className="text-center">
                                    <div className="text-xs font-black text-orange-600 mb-1">🥔</div>
                                    <p className="font-bold text-sm text-black">{m.carbs ? Math.round(m.carbs) : '--'}g</p>
                                    <p className="text-[8px] text-slate-500 font-bold">Carbs</p>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-xs font-black text-red-600 mb-1">🍗</div>
                                    <p className="font-bold text-sm text-black">{m.protein ? Math.round(m.protein) : '--'}g</p>
                                    <p className="text-[8px] text-slate-500 font-bold">Protein</p>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-xs font-black text-yellow-700 mb-1">🫒</div>
                                    <p className="font-bold text-sm text-black">{m.fat ? Math.round(m.fat) : '--'}g</p>
                                    <p className="text-[8px] text-slate-500 font-bold">Fat</p>
                                  </div>
                                </div>
                              </div>
                           </div>
                           
                           <div className="mt-4 flex gap-3">
                             <button 
                               onClick={() => handleLog({ description: m.name, calories: m.kcal, meal_type: m.type.toLowerCase(), date: new Date().toISOString().split('T')[0] })}
                               className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg active:scale-95"
                             >
                               ✓ Log
                             </button>
                             <button
                               onClick={() => toggleRecipe(m.name)}
                               disabled={loadingRecipes[m.name]}
                               className="flex-1 py-3 bg-gradient-to-r from-orange-400 to-orange-500 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:from-orange-500 hover:to-orange-600 transition-all shadow-md hover:shadow-lg active:scale-95 disabled:opacity-50"
                             >
                               {loadingRecipes[m.name] ? '⏳' : expandedRecipes[m.name] ? '▼ Recipe' : '📖 Recipe'}
                             </button>
                           </div>

                           {/* Recipe Expansion */}
                           {expandedRecipes[m.name] && recipes[m.name] && (
                             <div className="mt-4 pt-4 border-t-2 border-orange-200 space-y-3">
                               <div className="bg-orange-50 rounded-xl p-3">
                                 <div className="flex justify-between items-center mb-2">
                                   <span className="text-[8px] font-black uppercase text-orange-700 tracking-widest">⏱️ Cooking Time</span>
                                   <span className="text-sm font-bold text-orange-800">{recipes[m.name].cookingTime} min</span>
                                 </div>
                                 <div className="flex justify-between items-center">
                                   <span className="text-[8px] font-black uppercase text-orange-700 tracking-widest">📊 Difficulty</span>
                                   <span className="text-sm font-bold text-orange-800">{recipes[m.name].difficulty}</span>
                                 </div>
                               </div>

                               {/* Ingredients */}
                               <div>
                                 <h6 className="text-[9px] font-black uppercase text-slate-700 tracking-widest mb-2">🥘 Ingredients</h6>
                                 <div className="bg-white rounded-lg p-3 border border-slate-100 max-h-32 overflow-y-auto space-y-1">
                                   {recipes[m.name].ingredients?.map((ing: string, idx: number) => (
                                     <div key={idx} className="text-[8px] text-slate-600 flex gap-2">
                                       <span className="text-orange-500 font-black">•</span>
                                       <span>{ing}</span>
                                     </div>
                                   ))}
                                 </div>
                               </div>

                               {/* Instructions */}
                               <div>
                                 <h6 className="text-[9px] font-black uppercase text-slate-700 tracking-widest mb-2">👨‍🍳 Instructions</h6>
                                 <div className="bg-white rounded-lg p-3 border border-slate-100 max-h-40 overflow-y-auto space-y-1">
                                   {recipes[m.name].instructions?.map((step: string, idx: number) => (
                                     <div key={idx} className="text-[8px] text-slate-600 flex gap-2">
                                       <span className="font-black text-orange-600 min-w-5">{idx + 1}.</span>
                                       <span>{step}</span>
                                     </div>
                                   ))}
                                 </div>
                               </div>

                               {/* Tips */}
                               {recipes[m.name].tips && (
                                 <div className="bg-amber-50 rounded-lg p-2 border-l-4 border-amber-400">
                                   <p className="text-[8px] font-bold text-amber-900">💡 {recipes[m.name].tips}</p>
                                 </div>
                               )}
                             </div>
                           )}
                        </div>
                      );
                      })}
                   </div>
                 </div>
               )}
             </>
           ) : (
             <div className="glass-card p-12 rounded-[40px] bg-gradient-to-br from-emerald-50/50 to-transparent border-2 border-dashed border-emerald-300 text-center">
               <div className="text-4xl mb-4">🌟</div>
               <h5 className="font-black text-lg text-slate-800 mb-2">Ready for personalized recommendations?</h5>
               <p className="text-slate-600 text-sm mb-4">Tell {buddyName} what kind of meal you're looking for above, and she'll suggest the perfect options based on your diet preference and available ingredients.</p>
               <div className="text-xs font-bold text-emerald-700 bg-emerald-100/50 rounded-xl p-3">
                 💡 Tip: Combine diet selection, ingredients, and a specific request for best results!
               </div>
             </div>
           )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
           {/* Custom Log */}
           <div className="lg:col-span-5 space-y-6">
              <h4 className="text-xl font-display font-black text-black px-4">Log a Meal</h4>
              <div className="glass-card p-10 rounded-[40px] bg-white border-sky-100 space-y-8 shadow-sm">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">What did you eat?</label>
                    <input className="w-full p-5 bg-slate-50 rounded-2xl font-bold outline-none border border-transparent focus:border-sky-200 text-black" placeholder="e.g. Avocado Toast" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Calories</label>
                       <input type="number" className="w-full p-5 bg-slate-50 rounded-2xl font-bold outline-none text-black" value={form.calories} onChange={e => setForm({...form, calories: parseInt(e.target.value)})} />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Meal Type</label>
                       <select className="w-full p-5 bg-slate-50 rounded-2xl font-bold outline-none text-black appearance-none cursor-pointer" value={form.meal_type} onChange={e => setForm({...form, meal_type: e.target.value as any})}>
                          <option value="breakfast">Breakfast</option>
                          <option value="lunch">Lunch</option>
                          <option value="dinner">Dinner</option>
                          <option value="snack">Snack</option>
                       </select>
                    </div>
                 </div>
                 <Button onClick={() => handleLog()} isLoading={isLogging} className="w-full py-5 rounded-[24px] bg-black text-white font-black">Save My Meal</Button>
              </div>
           </div>

           {/* History */}
           <div className="lg:col-span-7 space-y-6">
              <h4 className="text-xl font-display font-black text-black px-4">Today's Meals</h4>
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                 {meals.slice().reverse().map(m => (
                   <div key={m.meal_id} className="flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-100 shadow-sm group hover:border-emerald-200 transition-all">
                      <div className="flex items-center gap-6">
                         <div className="w-14 h-14 bg-sky-50 rounded-2xl flex items-center justify-center text-2xl text-sky-600">🍛</div>
                         <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{m.meal_type}</p>
                            <h5 className="font-bold text-black">{m.description}</h5>
                         </div>
                      </div>
                      <span className="font-black text-sm text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full">{m.calories} KCAL</span>
                   </div>
                 ))}
                 {!meals.length && (
                   <div className="text-center py-20 bg-slate-50/50 rounded-[40px] border-2 border-dashed border-slate-200">
                     <p className="text-slate-400 font-medium italic">No meals logged yet today.</p>
                   </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </Layout>
  );
};