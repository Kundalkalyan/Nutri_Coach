import { FoodItem, WorkoutItem, HabitChallenge, UserProfile } from './types';

export const INDIAN_FOOD_DATABASE: Omit<FoodItem, 'id'>[] = [
  { name: 'Roti (Whole Wheat)', quantity: 1, unit: 'piece', calories: 85, protein: 3, carbs: 18, fat: 0.5, fiber: 2.2, sugar: 0.2, sodium: 2 },
  { name: 'Plain Rice (Basmati/White)', quantity: 1, unit: 'plate (150g)', calories: 195, protein: 4, carbs: 43, fat: 0.4, fiber: 0.6, sugar: 0, sodium: 5 },
  { name: 'Yellow Moong Dal (Cooked)', quantity: 1, unit: 'bowl (150ml)', calories: 120, protein: 7, carbs: 19, fat: 2, fiber: 4.5, sugar: 0.5, sodium: 180 },
  { name: 'Paneer Butter Masala', quantity: 1, unit: 'plate (200g)', calories: 340, protein: 12, carbs: 10, fat: 28, fiber: 1.5, sugar: 3.5, sodium: 450 },
  { name: 'Chicken Curry (Home-style)', quantity: 1, unit: 'bowl (150g)', calories: 220, protein: 22, carbs: 6, fat: 12, fiber: 1, sugar: 1.2, sodium: 390 },
  { name: 'Fish Curry (Indian style)', quantity: 1, unit: 'bowl (150g)', calories: 180, protein: 18, carbs: 5, fat: 10, fiber: 0.8, sugar: 0.5, sodium: 350 },
  { name: 'Boiled Egg (Large)', quantity: 1, unit: 'piece', calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0, sugar: 0, sodium: 62 },
  { name: 'Double Toned Milk (Amul Taaza)', quantity: 1, unit: 'glass (250ml)', calories: 118, protein: 8, carbs: 11.5, fat: 3.8, fiber: 0, sugar: 11.5, sodium: 120 },
  { name: 'Plain Curd (Home-made)', quantity: 1, unit: 'bowl (100g)', calories: 60, protein: 3.5, carbs: 4.7, fat: 3, fiber: 0, sugar: 4.7, sodium: 50 },
  { name: 'Poha (with peanuts)', quantity: 1, unit: 'plate (150g)', calories: 250, protein: 6, carbs: 38, fat: 8, fiber: 2.5, sugar: 2, sodium: 280 },
  { name: 'Upma (Semolina)', quantity: 1, unit: 'plate (150g)', calories: 220, protein: 5, carbs: 34, fat: 7, fiber: 2.2, sugar: 1.5, sodium: 310 },
  { name: 'Idli (Rice & Urad Dal)', quantity: 2, unit: 'pieces', calories: 110, protein: 3, carbs: 24, fat: 0.3, fiber: 1.2, sugar: 0.3, sodium: 90 },
  { name: 'Masala Dosa', quantity: 1, unit: 'piece', calories: 290, protein: 5.5, carbs: 48, fat: 8.5, fiber: 2.8, sugar: 0.8, sodium: 320 },
  { name: 'Aloo Paratha (No Butter)', quantity: 1, unit: 'piece', calories: 210, protein: 4.5, carbs: 36, fat: 5.5, fiber: 3, sugar: 1.1, sodium: 240 },
  { name: 'Chole Masala (Chickpeas)', quantity: 1, unit: 'bowl (150g)', calories: 215, protein: 8.5, carbs: 32, fat: 6, fiber: 7.5, sugar: 2, sodium: 410 },
  { name: 'Rajma Masala (Red Kidney Beans)', quantity: 1, unit: 'bowl (150g)', calories: 190, protein: 8, carbs: 28, fat: 5, fiber: 6.8, sugar: 1.8, sodium: 380 },
  { name: 'Mixed Sprouts Salad', quantity: 1, unit: 'bowl (100g)', calories: 85, protein: 6.5, carbs: 14, fat: 0.5, fiber: 3.5, sugar: 1.2, sodium: 45 },
  { name: 'Masala Oats (Cooked)', quantity: 1, unit: 'bowl (150g)', calories: 155, protein: 5.2, carbs: 26, fat: 3.1, fiber: 4.2, sugar: 0.8, sodium: 250 },
  { name: 'Banana (Medium)', quantity: 1, unit: 'piece', calories: 105, protein: 1.3, carbs: 27, fat: 0.3, fiber: 3.1, sugar: 14.4, sodium: 1 },
  { name: 'Apple (Medium)', quantity: 1, unit: 'piece', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4.4, sugar: 19, sodium: 2 },
  { name: 'Samosa (Fried)', quantity: 1, unit: 'piece', calories: 260, protein: 3.5, carbs: 32, fat: 13, fiber: 1.8, sugar: 1, sodium: 350 },
  { name: 'Milk Tea with Sugar', quantity: 1, unit: 'cup (150ml)', calories: 75, protein: 1.8, carbs: 12, fat: 2.2, fiber: 0, sugar: 10, sodium: 35 },
  { name: 'Assamese Thali (Rice, Dal, Alu Pitika, Saak)', quantity: 1, unit: 'plate', calories: 450, protein: 14, carbs: 85, fat: 6, fiber: 5.5, sugar: 1, sodium: 450 },
  { name: 'Hostel Rice, Dal, and Egg Thali', quantity: 1, unit: 'plate', calories: 480, protein: 18, carbs: 75, fat: 12, fiber: 4, sugar: 0.5, sodium: 520 },
  { name: 'Sattu Drink (Roasted Gram Flour)', quantity: 1, unit: 'glass (300ml)', calories: 165, protein: 9, carbs: 24, fat: 2.2, fiber: 5, sugar: 0.5, sodium: 150 },
  { name: 'Roasted Chana', quantity: 1, unit: 'handful (30g)', calories: 110, protein: 6, carbs: 18, fat: 1.5, fiber: 4.8, sugar: 0.8, sodium: 80 }
];

export const WORKOUT_LIBRARY: Omit<WorkoutItem, 'id' | 'completed'>[] = [
  // Weight Loss
  { name: 'HIIT Cardio Blaster', sets: 4, reps: 45, duration: 25, caloriesBurned: 280, difficulty: 'intermediate', instructions: 'High intensity interval circuit: Jumping jacks, high knees, burpees, mountain climbers. Work for 45s, rest for 15s.', category: 'Weight loss' },
  { name: 'Fat Burn Bodyweight Circuit', sets: 3, reps: 15, duration: 20, caloriesBurned: 180, difficulty: 'beginner', instructions: 'A quick full body circuit of squats, push-ups, lunges, and plank hold. Maintain constant pace.', category: 'Weight loss' },
  // Gym Workouts
  { name: 'Gym Strength Push Day', sets: 4, reps: 10, duration: 45, caloriesBurned: 350, difficulty: 'advanced', instructions: 'Includes Bench Press, Overhead Press, Incline Dumbbell Flyes, Tricep Pushdowns, and Lateral Raises.', category: 'Gym workout' },
  { name: 'Gym Strength Pull Day', sets: 4, reps: 10, duration: 45, caloriesBurned: 330, difficulty: 'advanced', instructions: 'Includes Deadlifts, Lat Pulldowns, Seated Cable Rows, Bicep Hammer Curls, and Face Pulls.', category: 'Gym workout' },
  // Home Workouts (Perfect for hostel boarders!)
  { name: 'Hostel Room Full Body Blitz', sets: 3, reps: 15, duration: 15, caloriesBurned: 150, difficulty: 'beginner', instructions: 'Pushups on floor/bed, squat pulses, chair dips, backpack-weighted lunges, and plank hold. No equipment needed!', category: 'Home workout' },
  { name: 'Quick Morning Warmup & Stretch', sets: 2, reps: 10, duration: 10, caloriesBurned: 60, difficulty: 'beginner', instructions: 'Arm circles, neck rolls, bodyweight squats, cat-cow stretch, hamstring stretches, and deep breathing.', category: 'Stretching' },
  // Yoga & Beginner
  { name: 'Sun Salutation (Surya Namaskar)', sets: 5, reps: 12, duration: 15, caloriesBurned: 90, difficulty: 'beginner', instructions: 'Flow through 12 postures aligning movement with breathing. Excellent for mobility and baseline stamina.', category: 'Yoga' },
  { name: 'Stress Buster Yoga', sets: 1, reps: 1, duration: 20, caloriesBurned: 70, difficulty: 'beginner', instructions: 'Focus on Child\'s Pose, Cobra Pose, Warrior I, Triangle Pose, and Savasana. Enhances concentration and calms nerves.', category: 'Yoga' },
  { name: 'Stretching & Core Alignment', sets: 3, reps: 12, duration: 15, caloriesBurned: 100, difficulty: 'intermediate', instructions: 'Crunches, Russian twists, bird-dog, butterfly stretch, shoulder stretch, and cobra stretch.', category: 'Stretching' }
];

export const INITIAL_HABITS: HabitChallenge[] = [
  { id: 'h1', name: 'Hydrate 3L', description: 'Drink at least 3 liters (3000ml) of pure water today.', completedDates: [], streak: 0, badge: '💧 Hydration Hero', category: 'hydration' },
  { id: 'h2', name: 'Walk 8,000 Steps', description: 'Keep moving! Complete an 8000 step walk to stay active.', completedDates: [], streak: 0, badge: '🚶 Walking Champion', category: 'activity' },
  { id: 'h3', name: 'No Added Sugar', description: 'Avoid refined sugar, cold drinks, sweets, and high-sugar junk foods.', completedDates: [], streak: 0, badge: '🍎 Clean Sugar-Free', category: 'nutrition' },
  { id: 'h4', name: 'Hit Protein Target', description: 'Ensure you meet your calculated daily protein intake goal.', completedDates: [], streak: 0, badge: '🍳 Protein Master', category: 'nutrition' },
  { id: 'h5', name: 'Sleep Before 11 PM', description: 'Unwind and switch off screens to sleep early for muscle recovery.', completedDates: [], streak: 0, badge: '🌙 Sleep Guardian', category: 'sleep' },
  { id: 'h6', name: 'No Junk Food Challenge', description: 'Skip deep-fried samosas, momos, pizzas, or oily hostel mess snacks.', completedDates: [], streak: 0, badge: '🛡️ Shield of Health', category: 'lifestyle' }
];

export const PRESET_MEAL_PHOTOS = [
  {
    id: 'preset_thali',
    name: 'Standard North Indian Thali',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df056fb49785?w=500&q=80',
    description: 'Roti, rice, dal, mix veg curry, curd, salad',
    result: {
      foodItems: [
        { name: 'Whole Wheat Roti', quantity: 2, unit: 'pieces', calories: 170, protein: 6, carbs: 36, fat: 1, fiber: 4.4, sugar: 0.4, sodium: 4 },
        { name: 'Plain Rice', quantity: 1, unit: 'cup', calories: 130, protein: 2.6, carbs: 28, fat: 0.2, fiber: 0.4, sugar: 0, sodium: 2 },
        { name: 'Moong Dal Tadka', quantity: 1, unit: 'bowl', calories: 120, protein: 7, carbs: 19, fat: 2, fiber: 4.5, sugar: 0.5, sodium: 180 },
        { name: 'Mixed Vegetable Sabji', quantity: 1, unit: 'bowl', calories: 110, protein: 3, carbs: 14, fat: 5, fiber: 3.5, sugar: 2, sodium: 210 },
        { name: 'Plain Curd (Yogurt)', quantity: 1, unit: 'bowl', calories: 60, protein: 3.5, carbs: 4.7, fat: 3, fiber: 0, sugar: 4.7, sodium: 50 }
      ],
      confidence: 92,
      explanation: 'North Indian Thali detected containing 2 rotis, a small portion of white rice, yellow dal tadka, mix vegetables cooked in oil/spices, and standard homemade curd.'
    }
  },
  {
    id: 'preset_idli',
    name: 'Idli Sambar and Coconut Chutney',
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&q=80',
    description: '3 Idlis, 1 bowl sambar, 2 tbsp coconut chutney',
    result: {
      foodItems: [
        { name: 'Steamed Rice Idli', quantity: 3, unit: 'pieces', calories: 165, protein: 4.5, carbs: 36, fat: 0.5, fiber: 1.8, sugar: 0.5, sodium: 135 },
        { name: 'Sambar', quantity: 1, unit: 'bowl', calories: 95, protein: 3.5, carbs: 15, fat: 2.5, fiber: 3, sugar: 1.5, sodium: 320 },
        { name: 'Coconut Chutney', quantity: 2, unit: 'tbsp', calories: 90, protein: 1, carbs: 4, fat: 8, fiber: 2, sugar: 0.5, sodium: 150 }
      ],
      confidence: 95,
      explanation: 'Idli Sambar platter. Three standard-size rice idlis, lentil-vegetable sambar soup, and coconut-based tempering chutney.'
    }
  },
  {
    id: 'preset_poha',
    name: 'Indori Poha with Sev & Tea',
    imageUrl: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500&q=80',
    description: 'Poha garnished with peanuts, pomegranate and a cup of tea',
    result: {
      foodItems: [
        { name: 'Poha with peanuts', quantity: 1, unit: 'plate', calories: 250, protein: 6, carbs: 38, fat: 8, fiber: 2.5, sugar: 2, sodium: 280 },
        { name: 'Fried Sev Topping', quantity: 2, unit: 'tbsp', calories: 80, protein: 1.5, carbs: 7, fat: 5, fiber: 0.5, sugar: 0.1, sodium: 180 },
        { name: 'Milk Tea with Sugar', quantity: 1, unit: 'cup', calories: 75, protein: 1.8, carbs: 12, fat: 2.2, fiber: 0, sugar: 10, sodium: 35 }
      ],
      confidence: 88,
      explanation: 'Indori-style yellow flattened rice (poha) topped with peanuts, crispy sev, and paired with a traditional sweet ginger tea.'
    }
  },
  {
    id: 'preset_hostel_egg',
    name: 'Hostel Mess Special Thali',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80',
    description: 'Rice, mass dal, and egg curry',
    result: {
      foodItems: [
        { name: 'White Rice', quantity: 1.5, unit: 'plate', calories: 290, protein: 6, carbs: 64, fat: 0.6, fiber: 0.9, sugar: 0, sodium: 3 },
        { name: 'Mess-style Masoor Dal', quantity: 1, unit: 'bowl', calories: 130, protein: 7.5, carbs: 21, fat: 3, fiber: 4.8, sugar: 0.6, sodium: 220 },
        { name: 'Egg Curry (1 Egg)', quantity: 1, unit: 'bowl', calories: 160, protein: 9.5, carbs: 4.5, fat: 11, fiber: 0.5, sugar: 0.8, sodium: 340 }
      ],
      confidence: 85,
      explanation: 'Standard cost-effective student thali from a hostel dining mess containing white rice, runny red lentil dal, and egg curry with spices.'
    }
  }
];

export const DEMO_PROFILE: UserProfile = {
  name: 'Aarav Sharma',
  age: 21,
  gender: 'male',
  height: 175,
  currentWeight: 78,
  targetWeight: 70,
  goal: 'lose_weight',
  activityLevel: 'moderately_active',
  foodPreference: 'non_vegetarian',
  medicalConditions: 'None',
  allergies: 'None',
  preferredCuisine: 'North Indian',
  dailyMealCount: 4,
  workoutAvailability: '5_days',
  bmi: 25.5,
  bmr: 1735,
  tdee: 2385,
  dailyCalorieTarget: 1885,
  proteinTarget: 130,
  carbsTarget: 195,
  fatTarget: 60,
  waterTarget: 3200,
  isOnboardingComplete: true
};

export const INITIAL_PROFILE: UserProfile = {
  name: '',
  age: 20,
  gender: 'male',
  height: 170,
  currentWeight: 70,
  targetWeight: 65,
  goal: 'maintain_fitness',
  activityLevel: 'lightly_active',
  foodPreference: 'vegetarian',
  medicalConditions: '',
  allergies: '',
  preferredCuisine: 'Indian',
  dailyMealCount: 3,
  workoutAvailability: '3_days',
  bmi: 24.2,
  bmr: 1600,
  tdee: 2100,
  dailyCalorieTarget: 2000,
  proteinTarget: 90,
  carbsTarget: 220,
  fatTarget: 60,
  waterTarget: 2500,
  isOnboardingComplete: false
};

const getRelativeDateString = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_MEAL_LOGS: any[] = [
  {
    id: 'm1',
    date: getRelativeDateString(0),
    type: 'breakfast',
    items: [
      { id: 'item_init_1', name: 'Roti (Whole Wheat)', quantity: 2, unit: 'piece', calories: 170, protein: 6, carbs: 36, fat: 1, fiber: 4.4, sugar: 0.4, sodium: 4 },
      { id: 'item_init_2', name: 'Plain Curd (Home-made)', quantity: 1, unit: 'bowl (100g)', calories: 60, protein: 3.5, carbs: 4.7, fat: 3, fiber: 0, sugar: 4.7, sodium: 50 }
    ]
  },
  {
    id: 'm2',
    date: getRelativeDateString(0),
    type: 'lunch',
    items: [
      { id: 'item_init_3', name: 'Plain Rice (Basmati/White)', quantity: 1, unit: 'plate', calories: 195, protein: 4, carbs: 43, fat: 0.4, fiber: 0.6, sugar: 0, sodium: 5 },
      { id: 'item_init_4', name: 'Yellow Moong Dal (Cooked)', quantity: 1.5, unit: 'bowl', calories: 180, protein: 10.5, carbs: 28.5, fat: 3, fiber: 6.7, sugar: 0.7, sodium: 270 }
    ]
  },
  {
    id: 'm_y_1',
    date: getRelativeDateString(1),
    type: 'breakfast',
    items: [
      { id: 'item_init_5', name: 'Poha (with peanuts)', quantity: 1.2, unit: 'plate', calories: 300, protein: 7.2, carbs: 45.6, fat: 9.6, fiber: 3, sugar: 2.4, sodium: 336 }
    ]
  },
  {
    id: 'm_y_2',
    date: getRelativeDateString(1),
    type: 'lunch',
    items: [
      { id: 'item_init_6', name: 'Assamese Thali (Rice, Dal, Alu Pitika, Saak)', quantity: 1, unit: 'plate', calories: 450, protein: 14, carbs: 85, fat: 6, fiber: 5.5, sugar: 1, sodium: 450 }
    ]
  }
];

export const INITIAL_WORKOUT_LOGS: any[] = [
  {
    id: 'w1',
    date: getRelativeDateString(0),
    workouts: [
      { id: 'w_init_1', name: 'Sun Salutation (Surya Namaskar)', sets: 5, reps: 12, duration: 15, caloriesBurned: 90, difficulty: 'beginner', instructions: 'Flow through 12 postures aligning movement with breathing.', completed: true, category: 'Yoga' }
    ]
  },
  {
    id: 'w_y_1',
    date: getRelativeDateString(1),
    workouts: [
      { id: 'w_init_2', name: 'Hostel Room Full Body Blitz', sets: 3, reps: 15, duration: 15, caloriesBurned: 150, difficulty: 'beginner', instructions: 'Pushups, squat pulses, chair dips, lunges, and plank hold.', completed: true, category: 'Home workout' }
    ]
  }
];

export const INITIAL_WATER_LOGS: any[] = [
  { id: 'wat1', date: getRelativeDateString(0), amountMl: 1250 },
  { id: 'wat_y1', date: getRelativeDateString(1), amountMl: 2250 }
];

export const INITIAL_PROGRESS_LOGS: any[] = [
  { id: 'p1', date: getRelativeDateString(14), weight: 79.5 },
  { id: 'p2', date: getRelativeDateString(7), weight: 78.8 },
  { id: 'p3', date: getRelativeDateString(0), weight: 78.0 }
];

export const HEALTH_TIPS = [
  "Hostel Tip: Sattu (roasted gram flour) contains 20%+ highly bioavailable protein. Mix 2 tbsp with water, lemon juice, and black salt for a quick high-protein shake under ₹10!",
  "Are you eating hostel mess food? Always take double the serving of dal or chickpeas, but squeeze lemon on it. Vitamin C in lemons boosts plant-based iron absorption by 3x!",
  "Water intake isn't just about weight loss; it boosts your brain capacity. Keep a water bottle on your study desk and sip every 15 minutes.",
  "Beginner Fitness: Do not jump straight to 100 burpees. Start with bodyweight squats, perfect your form, and target 15 reps. Consistency beats intensity every time.",
  "Budget Protein Hack: Whole eggs cost around ₹6-8 each in India and offer 6.3g of pure high-quality protein. Boil 3-4 eggs in an electric kettle inside your hostel room!",
  "Avoiding sugar? Beware of 'diet' colas or processed biscuits. Real foods like a banana or apple will satisfy sweet cravings while providing gut-friendly fiber.",
  "Rest Day Guidance: Muscles don't grow when you lift weights; they grow when you sleep and rest. Sleeping 7-8 hours is mandatory for muscle synthesis.",
  "Meal Replacement: Out of protein powder? Blend 250ml milk, 1 banana, 2 tbsp roasted chana powder, and 1 tbsp peanut butter for a delicious, cheap high-protein smoothie!"
];
