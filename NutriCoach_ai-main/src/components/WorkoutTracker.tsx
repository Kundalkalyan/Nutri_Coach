import React, { useState } from 'react';
import { UserProfile, WorkoutLog, WorkoutItem } from '../types';
import { WORKOUT_LIBRARY } from '../data';
import { 
  Dumbbell, 
  Plus, 
  Trash2, 
  Check, 
  Activity, 
  Flame, 
  PlayCircle, 
  BookOpen, 
  Sparkles, 
  AlertCircle 
} from 'lucide-react';

interface WorkoutTrackerProps {
  profile: UserProfile;
  workoutLogs: WorkoutLog[];
  onUpdateWorkoutLogs: (logs: WorkoutLog[]) => void;
}

export default function WorkoutTracker({ profile, workoutLogs, onUpdateWorkoutLogs }: WorkoutTrackerProps) {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [activeCategory, setActiveCategory] = useState<string>('Home workout');
  const [showManualForm, setShowManualForm] = useState(false);
  
  // Manual Form States
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState(3);
  const [exReps, setExReps] = useState(12);
  const [exDur, setExDur] = useState(15);
  const [exCals, setExCals] = useState(100);
  const [exDiff, setExDiff] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [exInst, setExInst] = useState('');

  // 1. Fetch current day's workouts
  const todayLog = workoutLogs.find((l) => l.date === selectedDate);
  const dayWorkouts = todayLog ? todayLog.workouts : [];

  const totalCalsBurned = dayWorkouts
    .filter((w) => w.completed)
    .reduce((sum, w) => sum + w.caloriesBurned, 0);

  // Filter workout library based on selected category tab
  const filteredLibrary = WORKOUT_LIBRARY.filter((w) => w.category.toLowerCase() === activeCategory.toLowerCase());

  // AI workout recommendation description based on goal
  const getAIWorkoutRecommendation = () => {
    if (profile.goal === 'lose_weight') {
      return {
        title: "AI Fat Burn Focus (Lose Weight)",
        desc: "Prioritize HIIT Cardio and Sun Salutations. Stagger high-intensity bursts with short rest windows of 20 seconds. This optimizes your caloric burn rate for up to 24 hours post-workout.",
        tip: "Avoid long rest gaps to keep heart rate in the active fat-burn zone."
      };
    } else if (profile.goal === 'build_muscle' || profile.goal === 'gain_weight') {
      return {
        title: "AI Progressive Overload (Muscle & Mass)",
        desc: "Prioritize Gym Strength Pull/Push plans. Emphasize progressive loading—try adding heavier weights or extra reps on your final sets. Target a target of 1.5g-2g protein per kg.",
        tip: "Commit to 3-4 heavy sets, resting 90-120 seconds between sets to maximize recovery."
      };
    } else {
      return {
        title: "AI Active Mobility & Core Stamina",
        desc: "Focus on Core stretching and standard Yoga postures. Align breathing with each holding state for 30 seconds. Perfect for general tone and high academic concentration.",
        tip: "Incorporate morning Surya Namaskars to stimulate baseline daily stamina."
      };
    }
  };
  const aiRec = getAIWorkoutRecommendation();

  // Add workout to day log
  const handleAddWorkout = (workout: Omit<WorkoutItem, 'id' | 'completed'>) => {
    const newItem: WorkoutItem = {
      ...workout,
      id: 'ex_' + Date.now() + Math.random().toString(36).substr(2, 4),
      completed: false
    };

    let updatedLogs: WorkoutLog[];
    if (todayLog) {
      const updatedWorkouts = [...todayLog.workouts, newItem];
      updatedLogs = workoutLogs.map((l) =>
        l.date === selectedDate ? { ...l, workouts: updatedWorkouts } : l
      );
    } else {
      const newLog: WorkoutLog = {
        id: 'w_log_' + Date.now(),
        date: selectedDate,
        workouts: [newItem]
      };
      updatedLogs = [...workoutLogs, newLog];
    }
    onUpdateWorkoutLogs(updatedLogs);
  };

  // Toggle exercise completed state
  const handleToggleComplete = (itemId: string) => {
    if (!todayLog) return;
    const updatedLogs = workoutLogs.map((l) => {
      if (l.date === selectedDate) {
        return {
          ...l,
          workouts: l.workouts.map((w) => (w.id === itemId ? { ...w, completed: !w.completed } : w))
        };
      }
      return l;
    });
    onUpdateWorkoutLogs(updatedLogs);
  };

  // Delete exercise from day log
  const handleDeleteWorkout = (itemId: string) => {
    if (!todayLog) return;
    const updatedLogs = workoutLogs.map((l) => {
      if (l.date === selectedDate) {
        return {
          ...l,
          workouts: l.workouts.filter((w) => w.id !== itemId)
        };
      }
      return l;
    }).filter(l => l.workouts.length > 0);

    onUpdateWorkoutLogs(updatedLogs);
  };

  // Manual Form Submit
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exName.trim()) return;

    handleAddWorkout({
      name: exName,
      sets: exSets,
      reps: exReps,
      duration: exDur,
      caloriesBurned: exCals,
      difficulty: exDiff,
      instructions: exInst || 'Custom manually logged physical training exercise.',
      category: 'Home workout'
    });

    setExName('');
    setShowManualForm(false);
  };

  const categoriesList = ['Home workout', 'Weight loss', 'Gym workout', 'Yoga', 'Stretching'];

  return (
    <div className="space-y-6" id="workout-tracker-tab-content">
      {/* Date picker and Calories burned display */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 bg-white border border-natural-border rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-forest-gray uppercase tracking-wide">Selected Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 border border-natural-border rounded-xl text-xs font-bold text-forest-dark bg-natural-bg/30 focus:outline-hidden focus:border-sage-dark"
          />
        </div>
        <div className="px-4 py-2.5 bg-sage-light text-sage-dark rounded-2xl text-xs font-bold flex items-center gap-2 border border-natural-border shrink-0">
          <Flame className="w-4 h-4 text-sage-dark animate-pulse" />
          <span>Final Burned: {totalCalsBurned} kcal today</span>
        </div>
      </div>

      {/* AI Workout Recommendation based on goal */}
      <div className="bg-sage-light/20 p-5 rounded-3xl border border-natural-border flex gap-4 items-start shadow-sm">
        <span className="p-2.5 rounded-2xl bg-sage-light text-sage-dark shrink-0">
          <Sparkles className="w-5 h-5 text-sage-dark" />
        </span>
        <div className="space-y-1 text-xs">
          <h4 className="font-extrabold text-forest-dark uppercase tracking-wider font-serif">{aiRec.title}</h4>
          <p className="text-forest-gray leading-relaxed">{aiRec.desc}</p>
          <p className="text-[10px] text-sage-dark font-bold mt-1.5">&ldquo;Tip: {aiRec.tip}&rdquo;</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Today's Active routines logs */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm" id="active-workouts-panel">
            <h3 className="font-extrabold text-forest-dark text-base mb-4 flex justify-between items-center font-serif">
              <span>Routines Logged ({dayWorkouts.length})</span>
              <span className="text-xs font-semibold text-forest-gray">Total: {dayWorkouts.filter(w => w.completed).length} / {dayWorkouts.length} complete</span>
            </h3>

            {dayWorkouts.length > 0 ? (
              <div className="space-y-4">
                {dayWorkouts.map((workout) => (
                  <div 
                    key={workout.id} 
                    className={`p-4 rounded-2xl border transition-all relative overflow-hidden ${
                      workout.completed 
                        ? 'border-sage-dark/40 bg-sage-light/10 text-forest-gray' 
                        : 'border-natural-border bg-white hover:border-sage-medium text-forest-dark'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="font-extrabold text-forest-dark text-sm block leading-tight font-serif">{workout.name}</span>
                        <span className="text-[10px] text-forest-gray font-bold block uppercase tracking-wider">
                          {workout.sets} Sets &bull; {workout.reps} Reps &bull; {workout.duration} mins &bull; {workout.caloriesBurned} kcal
                        </span>
                        <p className="text-xs text-forest-gray mt-2 leading-relaxed">{workout.instructions}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 z-10">
                        {/* Toggle complete button */}
                        <button
                          onClick={() => handleToggleComplete(workout.id)}
                          className={`p-2 rounded-xl transition-all cursor-pointer border ${
                            workout.completed 
                              ? 'bg-sage-dark text-white border-sage-dark shadow-sm' 
                              : 'bg-white text-forest-gray border-natural-border hover:text-sage-dark hover:border-sage-medium hover:bg-sage-light/40'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeleteWorkout(workout.id)}
                          className="p-2 bg-natural-bg/30 border border-natural-border text-forest-gray hover:text-rose-600 hover:border-rose-100 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-forest-gray bg-natural-bg/20 rounded-2xl border border-natural-border italic">
                No exercises logged on this date. Browse from the exercise catalog on the right to build your target routing.
              </div>
            )}
          </div>
        </div>

        {/* Right column: Library catalog and custom loader */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-forest-dark text-base font-serif">Exercise Library</h3>
              <button
                onClick={() => setShowManualForm(!showManualForm)}
                className="text-xs font-bold text-sage-dark hover:text-sage-medium cursor-pointer"
              >
                {showManualForm ? 'Show Catalog' : '+ Add Manual'}
              </button>
            </div>

            {showManualForm ? (
              /* Add manual workout form */
              <form onSubmit={handleManualSubmit} className="space-y-4 text-xs" id="manual-workout-form">
                <div>
                  <label className="block font-semibold text-forest-dark">Exercise Name</label>
                  <input
                    type="text"
                    required
                    value={exName}
                    onChange={(e) => setExName(e.target.value)}
                    placeholder="e.g. Kettle Boil squats"
                    className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-forest-dark">Sets</label>
                    <input
                      type="number"
                      value={exSets}
                      onChange={(e) => setExSets(parseInt(e.target.value) || 3)}
                      className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-forest-dark">Reps</label>
                    <input
                      type="number"
                      value={exReps}
                      onChange={(e) => setExReps(parseInt(e.target.value) || 12)}
                      className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-semibold text-forest-dark">Duration (mins)</label>
                    <input
                      type="number"
                      value={exDur}
                      onChange={(e) => setExDur(parseInt(e.target.value) || 10)}
                      className="mt-1 block w-full p-2 border border-natural-border rounded-xl text-center bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-forest-dark">Burn (kcal)</label>
                    <input
                      type="number"
                      value={exCals}
                      onChange={(e) => setExCals(parseInt(e.target.value) || 80)}
                      className="mt-1 block w-full p-2 border border-natural-border rounded-xl text-center bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-forest-dark">Difficulty</label>
                    <select
                      value={exDiff}
                      onChange={(e: any) => setExDiff(e.target.value)}
                      className="mt-1 block w-full p-2 border border-natural-border rounded-xl bg-white text-forest-dark"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-forest-dark">Instructions (optional)</label>
                  <textarea
                    rows={2}
                    value={exInst}
                    onChange={(e) => setExInst(e.target.value)}
                    placeholder="Instructions, reps velocity, or specific positions..."
                    className="mt-1 block w-full p-2.5 border border-natural-border rounded-xl focus:outline-hidden text-xs bg-natural-bg/30 text-forest-dark"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-sage-dark hover:bg-sage-medium text-white font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                >
                  Save and Add Workout
                </button>
              </form>
            ) : (
              /* exercise categories selectors & list catalog */
              <div className="space-y-4">
                {/* Category tab lists */}
                <div className="flex gap-2 overflow-x-auto pb-1" id="exercise-categories-rail">
                  {categoriesList.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        activeCategory === cat
                          ? 'bg-sage-dark text-white shadow-xs'
                          : 'bg-natural-bg/30 text-forest-gray hover:bg-sage-light/40 border border-natural-border'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Library exercises lists */}
                <div className="max-h-80 overflow-y-auto divide-y divide-natural-border pr-1">
                  {filteredLibrary.map((item, idx) => (
                    <div key={idx} className="py-3 flex items-start justify-between gap-3 text-xs">
                      <div className="flex-1">
                        <span className="font-bold text-forest-dark block leading-tight font-serif">{item.name}</span>
                        <span className="text-[10px] text-forest-gray font-semibold block mt-1">
                          {item.sets} Sets &bull; {item.reps} Reps &bull; {item.duration}m &bull; <strong className="text-sage-dark">{item.caloriesBurned} kcal</strong>
                        </span>
                        <p className="text-[10px] text-forest-gray mt-1 line-clamp-2 leading-relaxed">{item.instructions}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddWorkout(item)}
                        className="p-1.5 bg-sage-light/60 hover:bg-sage-dark text-sage-dark hover:text-white rounded-lg transition-all cursor-pointer self-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
