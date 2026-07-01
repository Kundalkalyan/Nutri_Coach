export type FitnessGoal = 'lose_weight' | 'gain_weight' | 'build_muscle' | 'maintain_fitness';
export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
export type FoodPreference = 'vegetarian' | 'non_vegetarian' | 'vegan';

export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number; // in cm
  currentWeight: number; // in kg
  targetWeight: number; // in kg
  goal: FitnessGoal;
  activityLevel: ActivityLevel;
  foodPreference: FoodPreference;
  medicalConditions: string;
  allergies: string;
  preferredCuisine: string;
  dailyMealCount: number;
  workoutAvailability: string; // e.g., '3_days', '5_days', 'everyday'
  // Calculated values
  bmi: number;
  bmr: number;
  tdee: number;
  dailyCalorieTarget: number;
  proteinTarget: number; // in grams
  carbsTarget: number; // in grams
  fatTarget: number; // in grams
  waterTarget: number; // in ml
  isOnboardingComplete?: boolean;
}

export interface Habit {
  id: string;
  name: string;
  completed: boolean;
  streak: number;
  category: string;
}

export interface FoodItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  isFavorite?: boolean;
}

export interface MealLog {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  items: FoodItem[];
}

export interface WorkoutItem {
  id: string;
  name: string;
  sets: number;
  reps: number;
  duration: number; // in minutes
  caloriesBurned: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  instructions: string;
  completed: boolean;
  category: string;
}

export interface WorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  workouts: WorkoutItem[];
}

export interface WaterLog {
  id: string;
  date: string; // YYYY-MM-DD
  amountMl: number;
}

export interface BodyProgressEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number;
  waist?: number; // in cm
  chest?: number; // in cm
  arms?: number; // in cm
  thighs?: number; // in cm
  bodyFat?: number; // in %
  notes?: string;
  photoUrl?: string;
}

export interface HabitChallenge {
  id: string;
  name: string;
  description: string;
  completedDates: string[]; // array of YYYY-MM-DD
  streak: number;
  badge: string;
  category: 'hydration' | 'activity' | 'nutrition' | 'sleep' | 'lifestyle';
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
