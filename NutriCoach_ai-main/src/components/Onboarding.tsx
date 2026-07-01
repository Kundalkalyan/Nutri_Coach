import { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile, FitnessGoal, ActivityLevel, FoodPreference } from '../types';
import { Sparkles, ArrowRight, ArrowLeft, Calculator, Flame, Dumbbell, ShieldCheck } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
  onCancel: () => void;
}

export default function Onboarding({ onComplete, onCancel }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [age, setAge] = useState<number>(22);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [height, setHeight] = useState<number>(170); // cm
  const [currentWeight, setCurrentWeight] = useState<number>(70); // kg
  const [targetWeight, setTargetWeight] = useState<number>(65); // kg
  const [goal, setGoal] = useState<FitnessGoal>('lose_weight');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderately_active');
  const [foodPreference, setFoodPreference] = useState<FoodPreference>('vegetarian');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [allergies, setAllergies] = useState('');
  const [preferredCuisine, setPreferredCuisine] = useState('Indian');
  const [dailyMealCount, setDailyMealCount] = useState<number>(4);
  const [workoutAvailability, setWorkoutAvailability] = useState('3_days');

  // Calculates standard fitness goals and macros
  const calculateTargets = (): UserProfile => {
    // 1. Calculate BMI
    const heightInMeters = height / 100;
    const bmi = parseFloat((currentWeight / (heightInMeters * heightInMeters)).toFixed(1));

    // 2. Calculate BMR (Mifflin-St Jeor)
    let bmr = 10 * currentWeight + 6.25 * height - 5 * age;
    if (gender === 'male') {
      bmr += 5;
    } else if (gender === 'female') {
      bmr -= 161;
    } else {
      bmr -= 80; // neutral
    }
    bmr = Math.round(bmr);

    // 3. Calculate TDEE
    let factor = 1.2; // sedentary
    if (activityLevel === 'lightly_active') factor = 1.375;
    if (activityLevel === 'moderately_active') factor = 1.55;
    if (activityLevel === 'very_active') factor = 1.725;
    const tdee = Math.round(bmr * factor);

    // 4. Calorie Target
    let dailyCalorieTarget = tdee;
    if (goal === 'lose_weight') {
      dailyCalorieTarget = tdee - 500;
      // Enforce safe limits
      const floor = gender === 'female' ? 1200 : 1500;
      if (dailyCalorieTarget < floor) {
        dailyCalorieTarget = floor;
      }
    } else if (goal === 'gain_weight') {
      dailyCalorieTarget = tdee + 400;
    } else if (goal === 'build_muscle') {
      dailyCalorieTarget = tdee + 250;
    }

    // 5. Macro splits (Protein, Fats, Carbs)
    // Protein: 1.8g per kg for muscle/lose weight, 1.5g for others
    let proteinMultiplier = 1.6;
    if (goal === 'build_muscle') proteinMultiplier = 2.0;
    else if (goal === 'lose_weight') proteinMultiplier = 1.8;
    const proteinTarget = Math.round(currentWeight * proteinMultiplier);

    // Fats: 25% of calories
    const fatCalories = dailyCalorieTarget * 0.25;
    const fatTarget = Math.round(fatCalories / 9);

    // Carbs: Remaining calories
    const remainingCalories = dailyCalorieTarget - (proteinTarget * 4 + fatTarget * 9);
    const carbsTarget = Math.max(50, Math.round(remainingCalories / 4));

    // 6. Water Target
    let waterTarget = 3000; // default 3L
    if (activityLevel === 'very_active') waterTarget = 3800;
    else if (activityLevel === 'moderately_active') waterTarget = 3200;
    else if (activityLevel === 'lightly_active') waterTarget = 2800;

    if (currentWeight > 80) waterTarget += 300;

    return {
      name: name || 'Fitness Pioneer',
      age,
      gender,
      height,
      currentWeight,
      targetWeight,
      goal,
      activityLevel,
      foodPreference,
      medicalConditions,
      allergies,
      preferredCuisine,
      dailyMealCount,
      workoutAvailability,
      bmi,
      bmr,
      tdee,
      dailyCalorieTarget,
      proteinTarget,
      carbsTarget,
      fatTarget,
      waterTarget
    };
  };

  const handleNext = () => {
    if (step === 1 && !name.trim()) {
      alert('Please enter your name.');
      return;
    }
    setStep(step + 1);
  };

  const handlePrev = () => {
    setStep(step - 1);
  };

  const handleFinalize = () => {
    const profile = calculateTargets();
    onComplete(profile);
  };

  const progressPct = Math.round((step / 4) * 100);

  return (
    <div className="min-h-screen bg-natural-bg py-12 px-4 sm:px-6 lg:px-8 font-sans flex flex-col items-center justify-center" id="onboarding-page">
      <div className="w-full max-w-xl bg-white shadow-md rounded-3xl border border-natural-border p-6 sm:p-10 relative overflow-hidden" id="onboarding-card">
        {/* Progress Indicator */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-sage-light" id="onboarding-progress-bar">
          <div
            className="h-full bg-sage-dark transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Step Headings */}
        <div className="flex items-center justify-between text-xs font-bold text-forest-gray mb-6" id="onboarding-steps-header">
          <span className="text-sage-dark">STEP {step} OF 4</span>
          <span className="uppercase tracking-wider">
            {step === 1 && 'Basic Bio'}
            {step === 2 && 'Body Metrics'}
            {step === 3 && 'Fitness Targets'}
            {step === 4 && 'Dietary Preferences'}
          </span>
        </div>

        {/* Render Step content */}
        {step === 1 && (
          <div className="space-y-6" id="step-1">
            <div>
              <h2 className="text-2xl font-extrabold text-forest-dark font-serif">Welcome! Let&apos;s start with your name.</h2>
              <p className="text-xs text-forest-gray mt-1">We personalize your AI coaching with your name.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-forest-dark">What should we call you?</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav"
                className="mt-2 block w-full px-4 py-3 border border-natural-border rounded-xl placeholder-forest-gray/40 bg-natural-bg/25 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Age</label>
                <input
                  type="number"
                  min="12"
                  max="100"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 20)}
                  className="mt-2 block w-full px-4 py-3 border border-natural-border rounded-xl bg-natural-bg/25 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Gender</label>
                <select
                  value={gender}
                  onChange={(e: any) => setGender(e.target.value)}
                  className="mt-2 block w-full px-4 py-3 border border-natural-border rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6" id="step-2">
            <div>
              <h2 className="text-2xl font-extrabold text-forest-dark font-serif">Enter your current body metrics.</h2>
              <p className="text-xs text-forest-gray mt-1">This allows scientific BMR and hydration target estimations.</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Height (cm)</label>
                <input
                  type="number"
                  min="100"
                  max="250"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value) || 160)}
                  className="mt-2 block w-full px-3 py-2.5 border border-natural-border rounded-xl bg-natural-bg/25 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Current (kg)</label>
                <input
                  type="number"
                  min="30"
                  max="200"
                  value={currentWeight}
                  onChange={(e) => setCurrentWeight(parseInt(e.target.value) || 60)}
                  className="mt-2 block w-full px-3 py-2.5 border border-natural-border rounded-xl bg-natural-bg/25 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Target (kg)</label>
                <input
                  type="number"
                  min="30"
                  max="200"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(parseInt(e.target.value) || 60)}
                  className="mt-2 block w-full px-3 py-2.5 border border-natural-border rounded-xl bg-natural-bg/25 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-forest-dark mb-2">Primary Goal</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'lose_weight', label: 'Lose Weight', desc: 'Burn fat slowly & safely' },
                  { id: 'gain_weight', label: 'Gain Weight', desc: 'Healthy weight & mass' },
                  { id: 'build_muscle', label: 'Build Muscle', desc: 'Tone & build lean mass' },
                  { id: 'maintain_fitness', label: 'Maintain Fitness', desc: 'Stay active & energetic' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGoal(item.id as FitnessGoal)}
                    className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                      goal === item.id
                        ? 'border-sage-dark bg-sage-light/50 text-forest-dark shadow-sm'
                        : 'border-natural-border hover:border-sage-medium/50 bg-white text-forest-gray'
                    }`}
                  >
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="text-[10px] text-forest-gray mt-1">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6" id="step-3">
            <div>
              <h2 className="text-2xl font-extrabold text-forest-dark font-serif">Activity Level &amp; Availability</h2>
              <p className="text-xs text-forest-gray mt-1">Help us align the calories with your actual metabolic expenditure.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-forest-dark mb-2">Activity Level</label>
              <div className="space-y-2">
                {[
                  { id: 'sedentary', label: 'Sedentary', desc: 'Little to no exercise, desk study/job' },
                  { id: 'lightly_active', label: 'Lightly Active', desc: 'Light exercise or walks 1-3 days/week' },
                  { id: 'moderately_active', label: 'Moderately Active', desc: 'Active workout or sports 3-5 days/week' },
                  { id: 'very_active', label: 'Very Active', desc: 'Heavy athletic training or active physical work' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivityLevel(item.id as ActivityLevel)}
                    className={`w-full p-3 rounded-2xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                      activityLevel === item.id
                        ? 'border-sage-dark bg-sage-light/50 text-forest-dark font-semibold'
                        : 'border-natural-border hover:border-sage-medium/50 bg-white text-forest-gray'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold block">{item.label}</span>
                      <span className="text-[10px] text-forest-gray">{item.desc}</span>
                    </div>
                    {activityLevel === item.id && <div className="w-2 h-2 rounded-full bg-sage-dark" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-forest-dark">Workout Schedule Commitment</label>
              <select
                value={workoutAvailability}
                onChange={(e) => setWorkoutAvailability(e.target.value)}
                className="mt-2 block w-full px-4 py-3 border border-natural-border rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
              >
                <option value="1_2_days">1-2 days a week (Beginner friendly)</option>
                <option value="3_days">3 days a week (Balanced)</option>
                <option value="5_days">5 days a week (Active athlete)</option>
                <option value="everyday">Every single day (Committed)</option>
              </select>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6" id="step-4">
            <div>
              <h2 className="text-2xl font-extrabold text-forest-dark font-serif">Diet &amp; Customization</h2>
              <p className="text-xs text-forest-gray mt-1">Filter meals based on food lifestyle preferences and allergies.</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'vegetarian', label: 'Vegetarian', desc: 'Plant & Dairy' },
                { id: 'non_vegetarian', label: 'Non-Veg', desc: 'Eggs & Meats' },
                { id: 'vegan', label: 'Vegan', desc: '100% Plant' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFoodPreference(item.id as FoodPreference)}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                    foodPreference === item.id
                      ? 'border-sage-dark bg-sage-light/50 text-forest-dark font-bold'
                      : 'border-natural-border hover:border-sage-medium/50 bg-white text-forest-gray'
                  }`}
                >
                  <span className="text-xs font-bold block">{item.label}</span>
                  <span className="text-[9px] text-forest-gray mt-0.5">{item.desc}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Allergies (if any)</label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="e.g. Peanuts, Gluten"
                  className="mt-2 block w-full px-3 py-2.5 border border-natural-border rounded-xl bg-natural-bg/25 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Preferred Cuisine</label>
                <input
                  type="text"
                  value={preferredCuisine}
                  onChange={(e) => setPreferredCuisine(e.target.value)}
                  placeholder="e.g. South Indian, Bengali"
                  className="mt-2 block w-full px-3 py-2.5 border border-natural-border rounded-xl bg-natural-bg/25 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Daily Meal Count</label>
                <select
                  value={dailyMealCount}
                  onChange={(e) => setDailyMealCount(parseInt(e.target.value) || 4)}
                  className="mt-2 block w-full px-3 py-2.5 border border-natural-border rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                >
                  <option value="3">3 Meals (Breakfast, Lunch, Dinner)</option>
                  <option value="4">4 Meals (with Snacks)</option>
                  <option value="5">5 Meals (High calorie/bulk)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Medical Notes (if any)</label>
                <input
                  type="text"
                  value={medicalConditions}
                  onChange={(e) => setMedicalConditions(e.target.value)}
                  placeholder="e.g. Thyroid, Acidity"
                  className="mt-2 block w-full px-3 py-2.5 border border-natural-border rounded-xl bg-natural-bg/25 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm"
                />
              </div>
            </div>

            <div className="rounded-xl bg-sage-light border border-natural-border p-3 text-xs text-sage-dark flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-sage-medium mt-0.5" />
              <span>
                By completing, our local engine will instantly compile your BMR and targeted macros.
              </span>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-6 border-t border-natural-border flex items-center justify-between" id="onboarding-actions">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="px-4 py-2 text-sm font-semibold text-forest-gray hover:text-forest-dark flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="text-sm font-semibold text-forest-gray hover:text-forest-dark cursor-pointer"
            >
              Cancel
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 text-sm font-bold text-white bg-sage-dark hover:bg-sage-medium rounded-xl shadow-sm flex items-center gap-1 cursor-pointer transition-all"
            >
              Next Step <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalize}
              className="px-6 py-3 text-sm font-bold text-white bg-sage-dark hover:bg-sage-medium rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Calculator className="w-4 h-4 animate-spin-slow" /> Calculate My Targets!
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
