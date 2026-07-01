import React, { useState } from 'react';
import { UserProfile } from '../types';
import { User, Scale, Ruler, Sparkles, Activity, Eye, ShieldAlert, Check } from 'lucide-react';

interface ProfilePageProps {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
}

export default function ProfilePage({ profile, onUpdateProfile }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Editable fields state
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [gender, setGender] = useState<'male' | 'female'>((profile.gender as 'male' | 'female') || 'male');
  const [height, setHeight] = useState(profile.height);
  const [weight, setWeight] = useState(profile.currentWeight);
  const [targetWeight, setTargetWeight] = useState(profile.targetWeight);
  const [goal, setGoal] = useState<'lose_weight' | 'gain_weight' | 'build_muscle' | 'maintain_fitness'>(profile.goal);
  const [preference, setPreference] = useState<'vegetarian' | 'non_vegetarian' | 'vegan'>(profile.foodPreference);
  const [activity, setActivity] = useState<'sedentary' | 'light' | 'moderate' | 'active'>(profile.activityLevel);

  // Handle calculation updates upon save
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Calculate BMI
    const heightInMeters = height / 100;
    const bmi = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));

    // 2. Calculate BMR (Mifflin-St Jeor formula)
    let calculatedBmr = 0;
    if (gender === 'male') {
      calculatedBmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      calculatedBmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }
    calculatedBmr = Math.round(calculatedBmr);

    // 3. Calculate TDEE
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725
    };
    const tdee = Math.round(calculatedBmr * activityMultipliers[activity]);

    // 4. Calorie and macro target offsets
    let calorieTarget = tdee;
    let proteinTarget = Math.round(weight * 1.5); // base: 1.5g per kg

    if (goal === 'lose_weight') {
      calorieTarget = Math.round(tdee - 400); // moderate deficit
      proteinTarget = Math.round(weight * 1.8); // higher protein to preserve muscle
    } else if (goal === 'gain_weight' || goal === 'build_muscle') {
      calorieTarget = Math.round(tdee + 300); // surplus
      proteinTarget = Math.round(weight * 2.0); // muscle gain
    }

    const carbTarget = Math.round((calorieTarget * 0.45) / 4);
    const fatTarget = Math.round((calorieTarget * 0.25) / 9);
    const waterTarget = Math.round(weight * 35); // 35ml per kg

    const updatedProfile: UserProfile = {
      ...profile,
      name,
      age,
      gender,
      height,
      currentWeight: weight,
      targetWeight,
      goal,
      foodPreference: preference,
      activityLevel: activity,
      bmi,
      bmr: calculatedBmr,
      tdee,
      dailyCalorieTarget: calorieTarget,
      proteinTarget,
      carbsTarget: carbTarget,
      fatTarget,
      waterTarget
    };

    onUpdateProfile(updatedProfile);
    setIsEditing(false);
    setToastMessage('Your NutriCoach fitness parameters have been updated and targets re-calculated!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 relative" id="profile-container">
      {/* Floating success banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-sage-dark text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border border-natural-border animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Overview header */}
      <div className="bg-forest-dark text-white p-6 rounded-3xl border border-natural-border shadow-sm flex flex-col sm:flex-row items-center gap-6 justify-between">
        <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
          <div className="w-16 h-16 bg-sage-dark rounded-full flex items-center justify-center text-white font-extrabold text-2xl uppercase shadow-xs border border-natural-border">
            {profile.name[0]}
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-white font-serif">{profile.name}</h2>
            <span className="text-xs text-natural-bg/75 font-semibold block capitalize">{profile.foodPreference} &bull; {profile.goal.replace('_', ' ')}</span>
          </div>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="px-4 py-2 bg-sage-dark hover:bg-sage-medium text-white text-xs font-bold rounded-xl transition-all cursor-pointer border border-natural-border shadow-xs"
        >
          {isEditing ? 'Cancel Edit' : 'Edit Profile Parameters'}
        </button>
      </div>

      {isEditing ? (
        /* Edit Profile Mode */
        <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm space-y-6">
          <h3 className="font-extrabold text-forest-dark text-base border-b border-natural-border/30 pb-3 font-serif">Update Metrics</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-forest-dark">Display Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
              />
            </div>

            <div>
              <label className="block font-semibold text-forest-dark">Age (years)</label>
              <input
                type="number"
                required
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value) || 20)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
              />
            </div>

            <div>
              <label className="block font-semibold text-forest-dark">Gender</label>
              <select
                value={gender}
                onChange={(e: any) => setGender(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border bg-white rounded-xl focus:outline-hidden font-bold text-forest-dark"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-forest-dark">Height (cm)</label>
              <input
                type="number"
                required
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value) || 170)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
              />
            </div>

            <div>
              <label className="block font-semibold text-forest-dark">Weight (kg)</label>
              <input
                type="number"
                required
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 60)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
              />
            </div>

            <div>
              <label className="block font-semibold text-forest-dark">Target Weight (kg)</label>
              <input
                type="number"
                required
                value={targetWeight}
                onChange={(e) => setTargetWeight(parseFloat(e.target.value) || 60)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-forest-dark">Fitness Goal</label>
              <select
                value={goal}
                onChange={(e: any) => setGoal(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border bg-white rounded-xl focus:outline-hidden font-bold text-forest-dark"
              >
                <option value="lose_weight">Lose Weight</option>
                <option value="gain_weight">Gain Weight</option>
                <option value="build_muscle">Build Muscle</option>
                <option value="maintain_fitness">Maintain General Fitness</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-forest-dark">Food Diet Preference</label>
              <select
                value={preference}
                onChange={(e: any) => setPreference(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border bg-white rounded-xl focus:outline-hidden font-bold text-forest-dark"
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="non_vegetarian">Non-Vegetarian</option>
                <option value="vegan">Vegan</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-forest-dark">Weekly Activity Coefficient</label>
              <select
                value={activity}
                onChange={(e: any) => setActivity(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-natural-border bg-white rounded-xl focus:outline-hidden font-bold text-forest-dark"
              >
                <option value="sedentary">Sedentary (Desks/Reading)</option>
                <option value="light">Lightly Active (Strolls/Yoga)</option>
                <option value="moderate">Moderately Active (Jogging/Sets)</option>
                <option value="active">Highly Active (Heavy gym weightlifting)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-sage-dark hover:bg-sage-medium text-white font-bold rounded-xl shadow-sm cursor-pointer transition-all text-xs"
          >
            Commit Changes and Re-calculate Targets
          </button>
        </form>
      ) : (
        /* View Profile Metrics Details Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="profile-view-grid">
          {/* Personal index */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm space-y-4">
            <h3 className="font-extrabold text-forest-dark text-base border-b border-natural-border/30 pb-2.5 font-serif">Biological Metadata</h3>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Age</span>
                <span className="text-forest-dark font-extrabold">{profile.age} years</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Gender</span>
                <span className="text-forest-dark font-extrabold capitalize">{profile.gender || 'Male'}</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Height</span>
                <span className="text-forest-dark font-extrabold">{profile.height} cm</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Current weight</span>
                <span className="text-forest-dark font-extrabold">{profile.currentWeight} kg</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Target Weight</span>
                <span className="text-forest-dark font-extrabold">{profile.targetWeight} kg</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">BMI Index</span>
                <span className="text-forest-dark font-extrabold">{profile.bmi}</span>
              </div>
            </div>
          </div>

          {/* Target guidelines */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm space-y-4">
            <h3 className="font-extrabold text-forest-dark text-base border-b border-natural-border/30 pb-2.5 font-serif">Calculated Nutrition Offsets</h3>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Daily Calorie Target</span>
                <span className="text-sage-dark font-extrabold text-sm">{profile.dailyCalorieTarget} kcal</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Daily Protein Target</span>
                <span className="text-forest-dark font-extrabold text-sm">{profile.proteinTarget}g</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Carbohydrate Target</span>
                <span className="text-forest-dark font-extrabold">{profile.carbsTarget}g</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Fats Target</span>
                <span className="text-forest-dark font-extrabold">{profile.fatTarget}g</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Basal Metabolic Rate (BMR)</span>
                <span className="text-forest-dark font-extrabold">{profile.bmr} kcal</span>
              </div>
              <div>
                <span className="text-forest-gray font-bold uppercase text-[9px] block">Hydration Target</span>
                <span className="text-sage-dark font-extrabold">{profile.waterTarget} ml</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
