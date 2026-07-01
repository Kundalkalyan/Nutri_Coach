import React, { useState } from 'react';
import { UserProfile, Habit } from '../types';
import { Award, Flame, Plus, Trash2, CheckCircle2, Circle, Sparkles, Check, Milestone, Zap } from 'lucide-react';

interface HabitsChallengesProps {
  profile: UserProfile;
  habits: Habit[];
  onUpdateHabits: (habits: Habit[]) => void;
}

export default function HabitsChallenges({ profile, habits, onUpdateHabits }: HabitsChallengesProps) {
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState<'hydration' | 'workout' | 'nutrition' | 'mindfulness'>('nutrition');
  
  // XP tracker simulation
  const [xp, setXp] = useState(120);

  // Toggle habit check for today
  const handleToggleHabit = (id: string) => {
    const updated = habits.map(h => {
      if (h.id === id) {
        const isCompleted = !h.completed;
        const currentStreak = isCompleted ? h.streak + 1 : Math.max(0, h.streak - 1);
        if (isCompleted) {
          setXp(prev => prev + 25); // gain 25 XP!
        }
        return {
          ...h,
          completed: isCompleted,
          streak: currentStreak
        };
      }
      return h;
    });
    onUpdateHabits(updated);
  };

  // Add custom habit
  const handleAddCustomHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const newHabit: Habit = {
      id: 'h_' + Date.now(),
      name: newHabitName,
      completed: false,
      streak: 0,
      category: newHabitCategory
    };

    onUpdateHabits([...habits, newHabit]);
    setNewHabitName('');
    setXp(prev => prev + 10); // small entry bonus
  };

  // Delete habit
  const handleDeleteHabit = (id: string) => {
    onUpdateHabits(habits.filter(h => h.id !== id));
  };

  // Pre-configured fitness challenges users can accept
  const fitnessChallenges = [
    { title: "No Sugar Detox (7 Days)", desc: "Avoid all sweet soft drinks, Indian sweets, and packaged biscuits.", reward: "150 XP", active: true },
    { title: "10,000 Daily Step Warrior", desc: "Accumulate 10k steps. Pro tip: Walk inside your corridor after dinner.", reward: "200 XP", active: false },
    { title: "Hostel Water-Gallon Challenge", desc: "Log 3.5 Liters of pure water intake daily.", reward: "100 XP", active: false }
  ];

  const totalCompletedCount = habits.filter(h => h.completed).length;
  const isAwardTrophyEligible = totalCompletedCount >= 4;

  const currentLevel = Math.floor(xp / 100) + 1;
  const levelXpProgress = xp % 100;

  return (
    <div className="space-y-6" id="habits-challenges-container">
      {/* Gamification Level Status Header */}
      <div className="bg-forest-dark text-white p-6 rounded-3xl border border-natural-border shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="p-3 bg-sage-medium/30 rounded-2xl text-white shadow-xs shrink-0">
            <Zap className="w-6 h-6 fill-sage-light text-sage-light" />
          </span>
          <div className="space-y-1">
            <h3 className="font-extrabold text-white text-base flex items-center gap-2 font-serif">
              <span>Fitness Quest Level {currentLevel}</span>
              <span className="text-[10px] bg-sage-dark text-white px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">Active Pioneer</span>
            </h3>
            <p className="text-xs text-natural-bg/75">Log meals, exercises, and habits to accrue high-fidelity experience points.</p>
          </div>
        </div>

        {/* XP level bar */}
        <div className="flex-1 max-w-sm space-y-1.5" id="xp-progress-bar">
          <div className="flex justify-between text-[11px] font-bold text-natural-bg/75 uppercase">
            <span>XP Progress ({levelXpProgress}/100)</span>
            <span>Level {currentLevel + 1}</span>
          </div>
          <div className="w-full bg-forest-gray rounded-full h-3 overflow-hidden border border-natural-border/35">
            <div className="bg-gradient-to-r from-sage-light to-sage-dark h-full transition-all duration-500" style={{ width: `${levelXpProgress}%` }} />
          </div>
        </div>
      </div>

      {/* Trophy unlock notification */}
      {isAwardTrophyEligible && (
        <div className="rounded-2xl bg-sage-light/25 border border-natural-border p-4 text-xs text-forest-dark flex items-start gap-3 shadow-sm" id="trophy-eligible-notice">
          <Award className="w-5 h-5 text-sage-dark fill-sage-light shrink-0 mt-0.5 animate-pulse" />
          <div>
            <strong className="block font-bold font-serif">Unstoppable Streak Champion!</strong>
            <span className="text-forest-gray">You have finalized {totalCompletedCount} daily habits. A visual bronze milestone award has been unlocked on your dashboard feed.</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="habits-split-grid">
        {/* Left column: Current habits list & quick toggle */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm" id="current-habits-panel">
            <h3 className="font-extrabold text-forest-dark text-base mb-6 flex justify-between items-center font-serif">
              <span>Daily Health Rituals</span>
              <span className="text-xs font-bold text-forest-gray">Logged: {totalCompletedCount} / {habits.length}</span>
            </h3>

            <div className="space-y-3.5">
              {habits.map((habit) => (
                <div 
                  key={habit.id} 
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    habit.completed 
                      ? 'border-sage-dark/30 bg-sage-light/10 text-forest-gray' 
                      : 'border-natural-border bg-natural-bg/15 hover:border-sage-medium/40 text-forest-dark'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleHabit(habit.id)}
                      className="text-forest-gray hover:text-sage-dark transition-colors cursor-pointer shrink-0"
                    >
                      {habit.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-sage-dark fill-sage-light/35" />
                      ) : (
                        <Circle className="w-5 h-5 text-forest-gray/60" />
                      )}
                    </button>

                    <div>
                      <span className={`text-xs font-bold block ${habit.completed ? 'line-through text-forest-gray/60 font-medium' : 'text-forest-dark'}`}>
                        {habit.name}
                      </span>
                      <span className="text-[9px] text-forest-gray block uppercase font-extrabold mt-0.5">
                        Category: {habit.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-sage-light text-sage-dark rounded-lg text-[9px] font-bold flex items-center gap-0.5 border border-natural-border shrink-0 animate-pulse">
                      <Flame className="w-3 h-3 fill-sage-dark text-sage-dark" /> {habit.streak}d Streak
                    </span>

                    <button
                      onClick={() => handleDeleteHabit(habit.id)}
                      className="p-1.5 text-forest-gray/60 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Habit Creation Form and Presets */}
        <div className="lg:col-span-5 space-y-6">
          {/* Add Habit form */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
            <h3 className="font-extrabold text-forest-dark text-base mb-4 font-serif">Add Custom Habit</h3>
            <form onSubmit={handleAddCustomHabit} className="space-y-4 text-xs" id="add-habit-form">
              <div>
                <label className="block font-semibold text-forest-dark">Habit Name</label>
                <input
                  type="text"
                  required
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  placeholder="e.g. Eat green raw cucumber salad"
                  className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
                />
              </div>

              <div>
                <label className="block font-semibold text-forest-dark">Category Tag</label>
                <select
                  value={newHabitCategory}
                  onChange={(e: any) => setNewHabitCategory(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-natural-border bg-white rounded-xl focus:outline-hidden font-bold text-forest-dark"
                >
                  <option value="nutrition">Nutrition / Meal Discipline</option>
                  <option value="workout">Physical workout / Steps</option>
                  <option value="hydration">Water tracking / Hydration</option>
                  <option value="mindfulness">Mindfulness / Meditation</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-sage-dark hover:bg-sage-medium text-white font-bold rounded-xl shadow-sm transition-all cursor-pointer"
              >
                Assemble daily habit
              </button>
            </form>
          </div>

          {/* Preset challenges list */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
            <h3 className="font-extrabold text-forest-dark text-base mb-3 flex items-center gap-1.5 font-serif">
              <Award className="w-4 h-4 text-sage-dark" /> Active Campus Quests
            </h3>
            <div className="space-y-3.5 text-xs">
              {fitnessChallenges.map((challenge, idx) => (
                <div key={idx} className="p-3 bg-natural-bg/25 border border-natural-border rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-forest-dark text-xs block leading-tight font-serif">{challenge.title}</span>
                    <span className="text-[9px] bg-sage-light text-sage-dark font-bold px-2 py-0.5 rounded-md shrink-0 border border-natural-border/60">
                      {challenge.reward}
                    </span>
                  </div>
                  <p className="text-[10px] text-forest-gray leading-relaxed">{challenge.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
