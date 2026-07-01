import { useState } from 'react';
import { UserProfile, MealLog, FoodItem } from '../types';
import { Sparkles, Check, Bookmark, RefreshCw, AlertCircle, ShoppingBag, PlusCircle, Trash, Dumbbell } from 'lucide-react';

interface MealPlannerProps {
  profile: UserProfile;
  mealLogs: MealLog[];
  onUpdateMealLogs: (logs: MealLog[]) => void;
}

interface PlannerMeal {
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  mealName: string;
  ingredients: string[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTimeMinutes: number;
  costLevel: string;
  healthBenefit: string;
  completed?: boolean;
}

export default function MealPlanner({ profile, mealLogs, onUpdateMealLogs }: MealPlannerProps) {
  const [plannerFilter, setPlannerFilter] = useState<'high_protein' | 'low_carb' | 'budget_friendly' | 'hostel_friendly'>('budget_friendly');
  const [preferences, setPreferences] = useState<'vegetarian' | 'non_vegetarian' | 'vegan'>(profile.foodPreference);
  const [generating, setGenerating] = useState(false);
  const [savedPlans, setSavedPlans] = useState<PlannerMeal[][]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active loaded meal plan
  const [activePlan, setActivePlan] = useState<PlannerMeal[]>([
    {
      mealType: 'breakfast',
      mealName: 'Masala Oats with Double Egg Whites',
      ingredients: ['40g instant masala oats', '2 boiled egg whites', '1 cup milk'],
      calories: 320,
      protein: 18,
      carbs: 42,
      fat: 6,
      prepTimeMinutes: 5,
      costLevel: 'Low',
      healthBenefit: 'High volume fiber from oats plus complete albumin protein for steady morning energy.',
      completed: false
    },
    {
      mealType: 'lunch',
      mealName: 'Hostel Sattu Shake with Kala Chana Salad',
      ingredients: ['3 tbsp sattu flour', '1 cup boiled black chana', 'Onion, tomato, lemon'],
      calories: 450,
      protein: 20,
      carbs: 65,
      fat: 5,
      prepTimeMinutes: 10,
      costLevel: 'Low',
      healthBenefit: 'Extremely cost-effective student-friendly protein that requires no gas stove.',
      completed: false
    },
    {
      mealType: 'snack',
      mealName: 'Roasted Chana & Double-Toned Milk',
      ingredients: ['1 small bowl (30g) roasted chana', '1 glass (250ml) double-toned milk'],
      calories: 228,
      protein: 14,
      carbs: 29,
      fat: 5.3,
      prepTimeMinutes: 2,
      costLevel: 'Low',
      healthBenefit: 'Instant hunger-buster, low glycemic index carbs paired with slow-release casein protein.',
      completed: false
    },
    {
      mealType: 'dinner',
      mealName: 'High-Protein Paneer Bhurji & Roti',
      ingredients: ['100g low-fat paneer', '1 tsp mustard oil, spices', '2 whole wheat rotis'],
      calories: 510,
      protein: 22,
      carbs: 46,
      fat: 18,
      prepTimeMinutes: 15,
      costLevel: 'Medium',
      healthBenefit: 'Excellent source of calcium and fat-soluble vitamins, helps build muscles overnight.',
      completed: false
    }
  ]);

  // Handle active planner generation from Gemini
  const handleGeneratePlan = async () => {
    setGenerating(true);
    try {
      const response = await fetch('/api/gemini/generate-meal-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile,
          filters: {
            type: plannerFilter,
            preference: preferences
          }
        })
      });

      if (!response.ok) throw new Error('API failure.');

      const data = await response.json();
      if (data.dayPlan && data.dayPlan.length > 0) {
        setActivePlan(data.dayPlan.map((p: any) => ({ ...p, completed: false })));
      } else {
        throw new Error('Empty plan returned.');
      }
    } catch (err) {
      console.error(err);
      // fallback mock generation based on specific selected filters
      let fallbackPlan: PlannerMeal[] = [];
      
      if (plannerFilter === 'high_protein') {
        fallbackPlan = [
          {
            mealType: 'breakfast',
            mealName: 'Boiled Egg Whites & Sprouts Moong Salad',
            ingredients: ['4 boiled egg whites', '1 bowl whole moong sprouts', 'Black salt & lemon juice'],
            calories: 280,
            protein: 26,
            carbs: 18,
            fat: 1,
            prepTimeMinutes: 5,
            costLevel: 'Low',
            healthBenefit: 'Immense protein concentration to prevent metabolic slowdowns.',
            completed: false
          },
          {
            mealType: 'lunch',
            mealName: 'Soya chunks curry with Basmati Rice',
            ingredients: ['50g high-protein soy chunks', '1 plate basmati white rice', 'Homemade curry masala'],
            calories: 490,
            protein: 30,
            carbs: 68,
            fat: 8,
            prepTimeMinutes: 20,
            costLevel: 'Low',
            healthBenefit: 'Plant-based soy chunks deliver nearly 52% pure amino proteins at minimal cost.',
            completed: false
          },
          {
            mealType: 'snack',
            mealName: 'Double-Toned Greek Curd with Almonds',
            ingredients: ['1 cup homemade thick curd', '10 almonds'],
            calories: 180,
            protein: 9,
            carbs: 10,
            fat: 11,
            prepTimeMinutes: 2,
            costLevel: 'Medium',
            healthBenefit: 'Healthy monounsaturated fats from nuts combined with rich active casein protein.',
            completed: false
          },
          {
            mealType: 'dinner',
            mealName: 'Paneer & Shimla Mirch Bhurji with 1 Chapati',
            ingredients: ['120g skimmed milk paneer', '1 green bell pepper', '1 whole wheat chapati'],
            calories: 460,
            protein: 24,
            carbs: 28,
            fat: 16,
            prepTimeMinutes: 15,
            costLevel: 'Medium',
            healthBenefit: 'Slow digesting paneer protein aids continuous muscular tissue recovery throughout sleep.',
            completed: false
          }
        ];
      } else {
        // general fallback
        fallbackPlan = [
          {
            mealType: 'breakfast',
            mealName: 'Upma with Peanuts and Veggies',
            ingredients: ['1 plate semolina upma', '1 handful roasted peanuts', 'Carrots and green peas'],
            calories: 340,
            protein: 8,
            carbs: 48,
            fat: 9,
            prepTimeMinutes: 10,
            costLevel: 'Low',
            healthBenefit: 'Balanced complex carbs to nourish energy channels during high mental focus.',
            completed: false
          },
          {
            mealType: 'lunch',
            mealName: 'Steamed Rice with yellow dal and fried egg',
            ingredients: ['1.5 plates basmati rice', '1 cup yellow dal tadka', '1 whole fried egg'],
            calories: 460,
            protein: 16,
            carbs: 62,
            fat: 10,
            prepTimeMinutes: 15,
            costLevel: 'Low',
            healthBenefit: 'Classic, highly accessible comfort dish packed with carbohydrates and essential fat-soluble vitamins.',
            completed: false
          },
          {
            mealType: 'snack',
            mealName: 'Banana & Sattu Shake',
            ingredients: ['1 medium banana', '2 tbsp roasted sattu gram powder', '1 glass water'],
            calories: 240,
            protein: 8,
            carbs: 46,
            fat: 2,
            prepTimeMinutes: 2,
            costLevel: 'Low',
            healthBenefit: 'Pure budget energizer shake, rich in potassium and digestive soluble prebiotic fiber.',
            completed: false
          },
          {
            mealType: 'dinner',
            mealName: 'Roti with Chole Masala & Salad',
            ingredients: ['2 whole wheat rotis', '1 bowl chickpea chole curry', 'Sliced cucumber & carrot'],
            calories: 440,
            protein: 12,
            carbs: 58,
            fat: 7,
            prepTimeMinutes: 20,
            costLevel: 'Low',
            healthBenefit: 'High fiber chickpea protein provides prolonged digestive satiety, ideal for sleep.',
            completed: false
          }
        ];
      }

      setActivePlan(fallbackPlan);
    } finally {
      setGenerating(false);
    }
  };

  // Log single meal item directly to today's active meal log
  const handleLogMealItem = (meal: PlannerMeal) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const loggedFood: FoodItem = {
      id: 'f_log_' + Date.now() + Math.random().toString(36).substr(2, 4),
      name: meal.mealName,
      quantity: 1,
      unit: 'serving',
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      fiber: 2,
      sugar: 1,
      sodium: 300,
      isFavorite: false
    };

    let existingLog = mealLogs.find((l) => l.date === todayStr && l.type === meal.mealType);
    let updatedLogs;

    if (existingLog) {
      const merged = [...existingLog.items, loggedFood];
      updatedLogs = mealLogs.map((l) =>
        l.date === todayStr && l.type === meal.mealType ? { ...l, items: merged } : l
      );
    } else {
      const newLog: MealLog = {
        id: 'log_' + Date.now(),
        date: todayStr,
        type: meal.mealType,
        items: [loggedFood]
      };
      updatedLogs = [...mealLogs, newLog];
    }

    onUpdateMealLogs(updatedLogs);
    
    // Toggle completed checkmark state in the planner card
    setActivePlan(activePlan.map(p => p.mealName === meal.mealName ? { ...p, completed: true } : p));
    setToastMessage(`Logged "${meal.mealName}" to your today's ${meal.mealType.toUpperCase()}!`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Replace one meal
  const handleReplaceSingleMeal = (idx: number) => {
    const options = [
      { name: 'Peanut Butter Bread Toast with Milk', calories: 340, protein: 12, carbs: 42, fat: 12 },
      { name: 'Tofu Bhurji & Paratha', calories: 420, protein: 16, carbs: 38, fat: 18 },
      { name: 'Kettle-Boiled Moong sprouts', calories: 150, protein: 10, carbs: 24, fat: 1 },
      { name: 'Kala Chana & Curd salad', calories: 280, protein: 12, carbs: 35, fat: 6 }
    ];
    const randomFood = options[Math.floor(Math.random() * options.length)];
    
    const updated = [...activePlan];
    updated[idx] = {
      ...updated[idx],
      mealName: randomFood.name,
      calories: randomFood.calories,
      protein: randomFood.protein,
      carbs: randomFood.carbs,
      fat: randomFood.fat,
      ingredients: ['Customized alternative replacement'],
      prepTimeMinutes: 5,
      costLevel: 'Low',
      healthBenefit: 'Dynamic replacement focused on high protein and easy prep.',
      completed: false
    };
    setActivePlan(updated);
  };

  // Save full day plan to saved list
  const handleSaveWholePlan = () => {
    setSavedPlans([...savedPlans, activePlan]);
    setToastMessage('Meal plan bookmarked successfully! Access saved plans in your bookmarks.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  return (
    <div className="space-y-6 relative" id="meal-planner-container">
      {/* Floating success banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-sage-dark text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border border-natural-border animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Filters selectors */}
      <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm space-y-4" id="planner-filters">
        <h3 className="font-extrabold text-forest-dark text-base flex items-center gap-2 font-serif">
          <Sparkles className="w-5 h-5 text-sage-dark animate-spin-slow" /> Custom Meal Plan Generator
        </h3>
        <p className="text-xs text-forest-gray">
          Tell us your constraint (e.g. living in a hostel without complex cooking gear, or shopping on a tight budget), and we will create a tailored healthy recipe card.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Preferences Toggle */}
          <div>
            <label className="font-bold text-forest-gray block mb-1.5 uppercase tracking-wider text-[10px]">Lifestyle preferences</label>
            <select
              value={preferences}
              onChange={(e: any) => setPreferences(e.target.value)}
              className="w-full px-3 py-2 border border-natural-border bg-white rounded-xl focus:outline-hidden font-semibold text-forest-dark"
            >
              <option value="vegetarian">100% Vegetarian</option>
              <option value="non_vegetarian">Non-Vegetarian</option>
              <option value="vegan">Vegan / Plant-based</option>
            </select>
          </div>

          {/* Goal selection */}
          <div>
            <label className="font-bold text-forest-gray block mb-1.5 uppercase tracking-wider text-[10px]">Nutrition strategy</label>
            <select
              value={plannerFilter}
              onChange={(e: any) => setPlannerFilter(e.target.value)}
              className="w-full px-3 py-2 border border-natural-border bg-white rounded-xl focus:outline-hidden font-semibold text-forest-dark"
            >
              <option value="budget_friendly">Budget-Friendly Diet (under ₹150/day)</option>
              <option value="hostel_friendly">Hostel Mess Hacks (No Kitchen)</option>
              <option value="high_protein">High Protein (Athletic goal)</option>
              <option value="low_carb">Low Carbohydrate (Keto friendly)</option>
            </select>
          </div>

          <div className="flex items-end lg:col-span-2">
            <button
              onClick={handleGeneratePlan}
              disabled={generating}
              className="w-full py-2.5 bg-sage-dark hover:bg-sage-medium disabled:opacity-50 text-white rounded-xl font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 text-xs"
            >
              {generating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Preparing customized cookbook...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-sage-light animate-pulse" /> Generate Personal Day Plan
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Active Day Plan display */}
      <div className="space-y-4" id="loaded-planner-discussions">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-forest-gray uppercase tracking-wider">Generated Meal plan card</span>
          <button
            onClick={handleSaveWholePlan}
            className="text-xs font-bold text-sage-dark hover:text-sage-medium flex items-center gap-1.5 cursor-pointer bg-white px-3 py-1.5 rounded-xl border border-natural-border shadow-xs"
          >
            <Bookmark className="w-3.5 h-3.5" /> Save Plan Bookmarks
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="planner-meals-grid">
          {activePlan.map((meal, idx) => (
            <div key={idx} className="bg-white rounded-3xl border border-natural-border p-5 shadow-sm flex flex-col justify-between hover:border-sage-medium/55 transition-colors">
              <div className="space-y-4">
                {/* Header info */}
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-sage-light/60 border border-natural-border/50 rounded-lg text-[10px] font-bold uppercase tracking-wider text-sage-dark">
                    {meal.mealType}
                  </span>
                  <div className="flex gap-2 text-[10px] text-forest-gray font-semibold">
                    <span>Prep: {meal.prepTimeMinutes}m</span>
                    <span>&bull;</span>
                    <span>Cost: <strong className="text-forest-dark">{meal.costLevel}</strong></span>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <h4 className="font-extrabold text-forest-dark text-sm leading-tight font-serif">{meal.mealName}</h4>
                  <p className="text-[10px] text-forest-gray mt-1">Macros: P:{meal.protein}g | C:{meal.carbs}g | F:{meal.fat}g</p>
                </div>

                {/* Ingredients list */}
                <div className="space-y-1 bg-natural-bg/15 p-3 rounded-2xl border border-natural-border/40">
                  <span className="text-[9px] font-bold text-forest-gray uppercase block mb-1">Ingredients:</span>
                  {meal.ingredients.map((ing, ingIdx) => (
                    <span key={ingIdx} className="text-xs text-forest-dark block">&bull; {ing}</span>
                  ))}
                </div>

                {/* Benefit statement */}
                <div className="text-[10px] leading-relaxed text-forest-gray italic">
                  &ldquo;{meal.healthBenefit}&rdquo;
                </div>
              </div>

              {/* Action utilities */}
              <div className="mt-5 pt-4 border-t border-natural-border/30 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleReplaceSingleMeal(idx)}
                  className="px-3 py-1.5 text-[10px] font-bold text-forest-gray hover:text-forest-dark rounded-lg bg-natural-bg/25 border border-natural-border/50 hover:bg-natural-bg/40 transition-all cursor-pointer"
                >
                  Replace Meal
                </button>

                {meal.completed ? (
                  <span className="text-[11px] font-bold text-sage-dark flex items-center gap-1.5 bg-sage-light/40 px-3 py-1.5 rounded-lg border border-natural-border">
                    <Check className="w-3.5 h-3.5" /> Logged to tracker
                  </span>
                ) : (
                  <button
                    onClick={() => handleLogMealItem(meal)}
                    className="px-4 py-2 bg-forest-dark hover:bg-forest-gray text-white text-[11px] font-bold rounded-xl flex items-center gap-1 cursor-pointer transition-all hover:shadow-sm"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-sage-light" /> Log and Eat Today
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
