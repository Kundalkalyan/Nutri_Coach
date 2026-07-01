import { useState, useEffect } from 'react';
import { UserProfile, MealLog, WorkoutLog, WaterLog, BodyProgressEntry } from '../types';
import { HEALTH_TIPS } from '../data';
import {
  Sparkles,
  Flame,
  Activity,
  Droplet,
  Plus,
  Scale,
  TrendingDown,
  Trophy,
  Dumbbell,
  CheckCircle,
  Clock,
  CircleAlert
} from 'lucide-react';

interface DashboardProps {
  profile: UserProfile;
  mealLogs: MealLog[];
  workoutLogs: WorkoutLog[];
  waterLogs: WaterLog[];
  progressLogs: BodyProgressEntry[];
  onNavigate: (tab: string) => void;
}

export default function Dashboard({
  profile,
  mealLogs,
  workoutLogs,
  waterLogs,
  progressLogs,
  onNavigate
}: DashboardProps) {
  const [tip, setTip] = useState('');

  useEffect(() => {
    // Select an AI tip of the day
    const dayIndex = new Date().getDate() % HEALTH_TIPS.length;
    setTip(HEALTH_TIPS[dayIndex]);
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Calculations for Daily Calorie tracker
  const todayMeals = mealLogs.filter((log) => log.date === todayStr);
  let caloriesConsumed = 0;
  let proteinConsumed = 0;
  let carbsConsumed = 0;
  let fatConsumed = 0;

  todayMeals.forEach((meal) => {
    meal.items.forEach((item) => {
      caloriesConsumed += (item.calories * item.quantity);
      proteinConsumed += (item.protein * item.quantity);
      carbsConsumed += (item.carbs * item.quantity);
      fatConsumed += (item.fat * item.quantity);
    });
  });

  caloriesConsumed = Math.round(caloriesConsumed);
  proteinConsumed = Math.round(proteinConsumed);
  carbsConsumed = Math.round(carbsConsumed);
  fatConsumed = Math.round(fatConsumed);

  const caloriesRemaining = Math.max(0, profile.dailyCalorieTarget - caloriesConsumed);
  const exceededCalorie = caloriesConsumed > profile.dailyCalorieTarget;
  const calPct = Math.min(100, Math.round((caloriesConsumed / profile.dailyCalorieTarget) * 100));

  // 2. Calculations for Water intake
  const todayWaterLog = waterLogs.find((l) => l.date === todayStr);
  const waterConsumed = todayWaterLog ? todayWaterLog.amountMl : 0;
  const waterPct = Math.min(100, Math.round((waterConsumed / profile.waterTarget) * 100));

  // 3. Workouts
  const todayWorkoutLog = workoutLogs.find((l) => l.date === todayStr);
  const workoutsCompletedCount = todayWorkoutLog
    ? todayWorkoutLog.workouts.filter((w) => w.completed).length
    : 0;

  // 4. Weight Progress Card values
  const latestWeightEntry = progressLogs.length > 0 ? progressLogs[progressLogs.length - 1].weight : profile.currentWeight;
  const weightDiff = parseFloat((latestWeightEntry - profile.targetWeight).toFixed(1));
  const hasMetWeightGoal = profile.goal === 'lose_weight' ? latestWeightEntry <= profile.targetWeight : latestWeightEntry >= profile.targetWeight;

  // SVG Chart 1: Weekly Calories (last 7 days)
  const getWeeklyCaloriesData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

      const dayMeals = mealLogs.filter((log) => log.date === dateStr);
      let dayCals = 0;
      dayMeals.forEach((meal) => {
        meal.items.forEach((item) => {
          dayCals += (item.calories * item.quantity);
        });
      });
      data.push({ dayLabel, calories: Math.round(dayCals) });
    }
    return data;
  };
  const weeklyCals = getWeeklyCaloriesData();

  // SVG Chart 2: Weight Progress
  const getWeightProgressData = () => {
    if (progressLogs.length > 0) {
      return progressLogs.slice(-7).map(entry => ({
        label: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weight: entry.weight
      }));
    }
    // Fallback if empty
    return [
      { label: 'Start', weight: profile.currentWeight },
      { label: 'Today', weight: latestWeightEntry }
    ];
  };
  const weightProg = getWeightProgressData();

  // SVG Chart 4: Water Intake Weekly
  const getWaterIntakeData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
      const wLog = waterLogs.find((l) => l.date === dateStr);
      data.push({ dayLabel, amount: wLog ? wLog.amountMl : 0 });
    }
    return data;
  };
  const weeklyWater = getWaterIntakeData();

  // SVG Chart 5: Workout consistency (days worked out vs days remaining)
  const getWorkoutConsistencyData = () => {
    const activeDaysCount = workoutLogs.filter(l => l.workouts.some(w => w.completed)).length;
    return {
      activeDays: activeDaysCount,
      restDays: Math.max(0, 7 - activeDaysCount)
    };
  };
  const workoutConsistency = getWorkoutConsistencyData();

  return (
    <div className="space-y-6" id="dashboard-tab-content">
      {/* Welcome Bar with Goal and AI Suggestion */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-sage-light/60 rounded-3xl border border-natural-border" id="welcome-coach-bar">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-dark flex items-center gap-2 font-serif">
            Namaste, {profile.name}! <span className="text-xl">👋</span>
          </h1>
          <p className="text-xs text-forest-gray mt-1">
            Track to reach your target of <strong className="text-sage-dark">{profile.targetWeight} kg</strong> from your starting <strong className="text-forest-dark">{profile.currentWeight} kg</strong>.
          </p>
        </div>
        <div className="flex items-center gap-2.5 px-4 py-2 bg-sage-dark text-white rounded-2xl text-xs font-bold shadow-sm">
          <Trophy className="w-4 h-4 text-earth-gold animate-bounce" />
          <span>Goal: {profile.goal.replace('_', ' ').toUpperCase()}</span>
        </div>
      </div>

      {/* AI Coach Tip of the day */}
      <div className="bg-white p-5 rounded-3xl border border-natural-border flex gap-4 items-start shadow-sm hover:border-sage-medium transition-colors" id="tip-card">
        <span className="p-2.5 rounded-2xl bg-sage-light text-sage-dark">
          <Sparkles className="w-5 h-5 text-sage-dark animate-spin-slow" />
        </span>
        <div className="space-y-1">
          <h4 className="text-xs font-bold tracking-wider text-sage-medium uppercase">AI NutriCoach Tip of the Day</h4>
          <p className="text-sm text-forest-dark leading-relaxed italic font-serif">&ldquo;{tip}&rdquo;</p>
        </div>
      </div>

      {/* Primary Circular Widget grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="primary-metrics-grid">
        {/* Calorie Progress Ring Card */}
        <div className="bg-white p-6 rounded-3xl border border-natural-border flex flex-col items-center justify-center relative shadow-sm" id="calorie-ring-card">
          <h3 className="font-extrabold text-forest-dark text-base mb-6 text-center w-full flex justify-between items-center font-serif">
            <span>Calorie Balance</span>
            <span className="text-xs font-semibold text-forest-gray">Daily Goal: {profile.dailyCalorieTarget} kcal</span>
          </h3>

          <div className="relative w-44 h-44 flex items-center justify-center" id="svg-circular-progress">
            <svg className="w-full h-full transform -rotate-90">
              {/* Back Circle */}
              <circle
                cx="88"
                cy="88"
                r="74"
                className="stroke-sage-light fill-none"
                strokeWidth="12"
              />
              {/* Front Circle */}
              <circle
                cx="88"
                cy="88"
                r="74"
                className={`${exceededCalorie ? 'stroke-earth-orange' : 'stroke-sage-dark'} fill-none transition-all duration-500`}
                strokeWidth="12"
                strokeDasharray={2 * Math.PI * 74}
                strokeDashoffset={2 * Math.PI * 74 * (1 - calPct / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center text-center">
              {exceededCalorie ? (
                <>
                  <span className="text-2xl font-extrabold text-earth-orange font-serif">+{caloriesConsumed - profile.dailyCalorieTarget}</span>
                  <span className="text-[10px] font-bold text-earth-orange uppercase">Exceeded</span>
                </>
              ) : (
                <>
                  <span className="text-3xl font-extrabold text-forest-dark font-serif">{caloriesRemaining}</span>
                  <span className="text-[10px] font-bold text-forest-gray uppercase tracking-wide">kcal remaining</span>
                </>
              )}
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-natural-border text-center">
            <div>
              <span className="text-xs text-forest-gray block font-semibold">Consumed</span>
              <span className="text-sm font-bold text-forest-dark">{caloriesConsumed} kcal</span>
            </div>
            <div>
              <span className="text-xs text-forest-gray block font-semibold">Goal Status</span>
              <span className={`text-sm font-bold ${exceededCalorie ? 'text-earth-orange' : 'text-sage-dark'}`}>
                {calPct}% Completed
              </span>
            </div>
          </div>
        </div>

        {/* Macros Breakdown Card */}
        <div className="bg-white p-6 rounded-3xl border border-natural-border flex flex-col justify-between shadow-sm" id="macros-card-dashboard">
          <div>
            <h3 className="font-extrabold text-forest-dark text-base mb-6 font-serif">Macronutrient Budget</h3>
            <div className="space-y-4">
              {/* Protein */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-forest-dark">🍳 Protein</span>
                  <span className="font-semibold text-forest-gray">{proteinConsumed}g / {profile.proteinTarget}g</span>
                </div>
                <div className="h-2.5 w-full bg-sage-light/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sage-dark rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.round((proteinConsumed / profile.proteinTarget) * 100))}%` }}
                  />
                </div>
              </div>

              {/* Carbs */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-forest-dark">🍞 Carbohydrates</span>
                  <span className="font-semibold text-forest-gray">{carbsConsumed}g / {profile.carbsTarget}g</span>
                </div>
                <div className="h-2.5 w-full bg-sage-light/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-earth-orange rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.round((carbsConsumed / profile.carbsTarget) * 100))}%` }}
                  />
                </div>
              </div>

              {/* Fats */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-forest-dark">🥑 Fats</span>
                  <span className="font-semibold text-forest-gray">{fatConsumed}g / {profile.fatTarget}g</span>
                </div>
                <div className="h-2.5 w-full bg-sage-light/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-earth-gold rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.round((fatConsumed / profile.fatTarget) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-natural-border flex items-center justify-between text-xs text-forest-gray font-semibold">
            <span>Macro Calorie split:</span>
            <span className="text-forest-dark">P:{proteinConsumed * 4}kcal | C:{carbsConsumed * 4}kcal | F:{fatConsumed * 9}kcal</span>
          </div>
        </div>

        {/* Quick Utilities Dashboard Widget */}
        <div className="bg-white p-6 rounded-3xl border border-natural-border flex flex-col justify-between shadow-sm" id="quick-utilities-card">
          <div>
            <h3 className="font-extrabold text-forest-dark text-base mb-6 font-serif">Today&apos;s Tracking Log</h3>
            <div className="space-y-3">
              {/* Water logging */}
              <div className="flex items-center justify-between p-3.5 bg-sage-light/30 rounded-2xl border border-natural-border">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-sage-light text-sage-dark rounded-xl">
                    <Droplet className="w-4 h-4 fill-sage-medium" />
                  </span>
                  <div>
                    <span className="text-xs font-bold text-forest-dark block">Hydration Status</span>
                    <span className="text-[10px] text-forest-gray">{waterConsumed} / {profile.waterTarget} ml</span>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('water')}
                  className="p-1.5 bg-white border border-natural-border text-sage-dark hover:bg-sage-light rounded-xl transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Workout completion */}
              <div className="flex items-center justify-between p-3.5 bg-sage-light/30 rounded-2xl border border-natural-border">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-sage-light text-earth-orange rounded-xl">
                    <Flame className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-xs font-bold text-forest-dark block">Workout Sessions</span>
                    <span className="text-[10px] text-forest-gray">
                      {workoutsCompletedCount > 0 ? `${workoutsCompletedCount} exercises completed` : 'No exercises logged yet'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('workout')}
                  className="p-1.5 bg-white border border-natural-border text-earth-orange hover:bg-sage-light rounded-xl transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Weight targets */}
              <div className="flex items-center justify-between p-3.5 bg-sage-light/30 rounded-2xl border border-natural-border">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-sage-light text-sage-dark rounded-xl">
                    <Scale className="w-4 h-4" />
                  </span>
                  <div>
                    <span className="text-xs font-bold text-forest-dark block">Latest Weight Record</span>
                    <span className="text-[10px] text-forest-gray">{latestWeightEntry} kg</span>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('profile')}
                  className="p-1.5 bg-white border border-natural-border text-sage-dark hover:bg-sage-light rounded-xl transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="text-[10px] font-bold text-forest-gray flex items-center gap-1 mt-4">
            <CheckCircle className="w-3.5 h-3.5 text-sage-dark" /> All logs saved locally inside browser session storage.
          </div>
        </div>
      </div>

      {/* Detailed Custom Visual SVG Graphs Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="dashboard-charts-panel">
        
        {/* SVG Chart 1: Weekly Calorie Intake */}
        <div className="bg-white p-5 rounded-3xl border border-natural-border shadow-sm flex flex-col justify-between" id="cal-chart-widget">
          <div>
            <h4 className="font-extrabold text-forest-dark text-sm mb-1 font-serif">Weekly Calorie intake</h4>
            <p className="text-[10px] text-forest-gray mb-4">Target threshold set at {profile.dailyCalorieTarget} kcal</p>
            
            <div className="h-40 w-full relative flex items-end justify-between px-2 pt-4">
              {/* Target Line Overlay */}
              <div 
                className="absolute left-0 w-full border-t border-dashed border-earth-orange/40 z-10" 
                style={{ bottom: `${Math.min(90, (profile.dailyCalorieTarget / 3000) * 100)}%` }}
              >
                <span className="bg-sage-light text-earth-orange text-[8px] font-bold px-1.5 py-0.5 rounded absolute right-1 -top-2 border border-natural-border">Target</span>
              </div>

              {weeklyCals.map((c, idx) => {
                const maxVal = 3000;
                const barPct = Math.min(100, Math.max(8, Math.round((c.calories / maxVal) * 100)));
                const isExceeded = c.calories > profile.dailyCalorieTarget;
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group relative">
                    {/* Tooltip on Hover */}
                    <div className="absolute -top-6 bg-forest-dark text-white text-[9px] font-bold py-0.5 px-1.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                      {c.calories} kcal
                    </div>
                    {/* Bar */}
                    <div 
                      className={`w-6 rounded-t-md transition-all duration-500 ${
                        isExceeded 
                          ? 'bg-linear-to-t from-earth-orange to-earth-orange/80 shadow-sm' 
                          : 'bg-linear-to-t from-sage-medium to-sage-dark shadow-sm'
                      }`}
                      style={{ height: `${barPct}%` }}
                    />
                    <span className="text-[9px] font-bold text-forest-gray mt-2">{c.dayLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* SVG Chart 2: Weight Progress trend */}
        <div className="bg-white p-5 rounded-3xl border border-natural-border shadow-sm flex flex-col justify-between" id="weight-chart-widget">
          <div>
            <h4 className="font-extrabold text-forest-dark text-sm mb-1 font-serif">Weight Progress Trend</h4>
            <p className="text-[10px] text-forest-gray mb-4">Goal: {profile.targetWeight} kg | Current: {latestWeightEntry} kg</p>
            
            <div className="h-40 w-full relative pt-4">
              {/* Custom Line Graph Drawing using SVG */}
              <svg className="w-full h-full" viewBox="0 0 200 100">
                {/* Gridlines */}
                <line x1="0" y1="20" x2="200" y2="20" stroke="#E8EAE0" strokeWidth="1" />
                <line x1="0" y1="50" x2="200" y2="50" stroke="#E8EAE0" strokeWidth="1" />
                <line x1="0" y1="80" x2="200" y2="80" stroke="#E8EAE0" strokeWidth="1" />
                
                {/* Polyline */}
                {(() => {
                  const paddingX = 15;
                  const stepX = (200 - paddingX * 2) / Math.max(1, weightProg.length - 1);
                  const weights = weightProg.map(w => w.weight);
                  const minW = Math.min(...weights, profile.targetWeight) - 2;
                  const maxW = Math.max(...weights, profile.currentWeight) + 2;
                  const range = maxW - minW || 1;

                  const points = weightProg.map((item, index) => {
                    const x = paddingX + index * stepX;
                    const y = 85 - ((item.weight - minW) / range) * 70;
                    return `${x},${y}`;
                  }).join(' ');

                  return (
                    <>
                      <polyline
                        fill="none"
                        stroke="#5A6D55"
                        strokeWidth="3"
                        strokeLinecap="round"
                        points={points}
                      />
                      {weightProg.map((item, index) => {
                        const x = paddingX + index * stepX;
                        const y = 85 - ((item.weight - minW) / range) * 70;
                        return (
                          <g key={index} className="group cursor-pointer">
                            <circle
                              cx={x}
                              cy={y}
                              r="4"
                              fill="#5A6D55"
                              stroke="#ffffff"
                              strokeWidth="1.5"
                            />
                            <text
                              x={x}
                              y={y - 8}
                              textAnchor="middle"
                              fill="#3A4338"
                              fontSize="6"
                              fontWeight="bold"
                              className="opacity-80 group-hover:opacity-100"
                            >
                              {item.weight}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
              {/* X Axis Labels */}
              <div className="flex justify-between px-2 mt-1">
                {weightProg.map((item, index) => (
                  <span key={index} className="text-[8px] font-bold text-forest-gray">{item.label}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SVG Chart 3: Hydration Intake bar */}
        <div className="bg-white p-5 rounded-3xl border border-natural-border shadow-sm flex flex-col justify-between" id="water-chart-widget">
          <div>
            <h4 className="font-extrabold text-forest-dark text-sm mb-1 font-serif">Water Intake Progress</h4>
            <p className="text-[10px] text-forest-gray mb-4">Evaluated against {profile.waterTarget}ml daily target</p>

            <div className="h-40 w-full relative flex items-end justify-between px-2 pt-4">
              {weeklyWater.map((w, idx) => {
                const maxW = 4000;
                const barPct = Math.min(100, Math.max(8, Math.round((w.amount / maxW) * 100)));
                const reachedGoal = w.amount >= profile.waterTarget;
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group relative">
                    <div className="absolute -top-6 bg-forest-dark text-white text-[9px] font-bold py-0.5 px-1.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                      {w.amount} ml
                    </div>
                    <div 
                      className={`w-6 rounded-t-md transition-all duration-500 ${
                        reachedGoal 
                          ? 'bg-gradient-to-t from-sage-medium to-sage-dark shadow-sm' 
                          : 'bg-gradient-to-t from-sage-light to-sage-light/80 opacity-60'
                      }`}
                      style={{ height: `${barPct}%` }}
                    />
                    <span className="text-[9px] font-bold text-forest-gray mt-2">{w.dayLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Weight progress feedback callout */}
      <div className="p-5 rounded-3xl bg-sage-dark text-white flex flex-col sm:flex-row items-center justify-between gap-4" id="cta-fittrack-dashboard">
        <div className="flex items-center gap-3.5">
          <span className="p-3 bg-white/15 rounded-2xl text-white shrink-0">
            <Scale className="w-6 h-6" />
          </span>
          <div>
            <h4 className="font-bold text-sm font-serif">Weight Goal Progress Assessment</h4>
            <p className="text-xs text-white/80 mt-0.5">
              {hasMetWeightGoal 
                ? "Congratulations! You have surpassed your milestone weight target. Continue tracking to maintain." 
                : `You are currently ${weightDiff > 0 ? `${weightDiff} kg above` : `${Math.abs(weightDiff)} kg away from`} your destination weight of ${profile.targetWeight} kg.`}
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('coach-chat')}
          className="px-4 py-2 text-xs font-bold bg-white text-sage-dark hover:bg-sage-light rounded-xl transition-all shrink-0 cursor-pointer flex items-center gap-1.5 shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-sage-medium animate-pulse" /> Consult Coach AI
        </button>
      </div>

    </div>
  );
}
