import { useState } from 'react';
import { UserProfile, WaterLog } from '../types';
import { Droplet, Plus, Volume2, Sparkles, Check, Flame, HelpCircle } from 'lucide-react';

interface WaterTrackerProps {
  profile: UserProfile;
  waterLogs: WaterLog[];
  onUpdateWaterLogs: (logs: WaterLog[]) => void;
}

export default function WaterTracker({ profile, waterLogs, onUpdateWaterLogs }: WaterTrackerProps) {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [customMl, setCustomMl] = useState<number>(250);

  // 1. Fetch logged water for selected date
  const dayLog = waterLogs.find((l) => l.date === selectedDate);
  const waterConsumed = dayLog ? dayLog.amountMl : 0;
  const targetMl = profile.waterTarget;
  const waterPct = Math.min(100, Math.round((waterConsumed / targetMl) * 100));

  // 2. Hydration streaks (consecutive days of reaching goal)
  const calculateStreak = () => {
    let streak = 0;
    const sortedLogs = [...waterLogs].sort((a, b) => b.date.localeCompare(a.date));
    
    let checkDate = new Date();
    // check today or yesterday first
    let todayStr = checkDate.toISOString().split('T')[0];
    let yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    let yesterdayStr = yesterday.toISOString().split('T')[0];

    const hasToday = waterLogs.find(l => l.date === todayStr && l.amountMl >= targetMl);
    const hasYesterday = waterLogs.find(l => l.date === yesterdayStr && l.amountMl >= targetMl);

    if (!hasToday && !hasYesterday) return 0;

    let searchDate = hasToday ? new Date() : yesterday;

    while (true) {
      const dateStr = searchDate.toISOString().split('T')[0];
      const log = waterLogs.find(l => l.date === dateStr);
      if (log && log.amountMl >= targetMl) {
        streak++;
        searchDate.setDate(searchDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };
  const streak = calculateStreak();

  // Add water helper
  const handleAddWater = (amount: number) => {
    let updatedLogs: WaterLog[];
    if (dayLog) {
      updatedLogs = waterLogs.map((l) =>
        l.date === selectedDate ? { ...l, amountMl: l.amountMl + amount } : l
      );
    } else {
      const newLog: WaterLog = {
        id: 'water_log_' + Date.now(),
        date: selectedDate,
        amountMl: amount
      };
      updatedLogs = [...waterLogs, newLog];
    }
    onUpdateWaterLogs(updatedLogs);
  };

  const handleResetWater = () => {
    const updated = waterLogs.filter(l => l.date !== selectedDate);
    onUpdateWaterLogs(updated);
  };

  const waterSuggestions = [
    "💧 Keep a dedicated 1-liter bottle at your study desk. Refill it 3 times to complete your target easily.",
    "📱 Set a 90-minute study alarm—each time it rings, take 3 large gulps of water.",
    "🍋 If plain water feels boring, squeeze a slice of lemon or add mint leaves to create a healthy detox infuser.",
    "🥗 Eating spicy Indian curries or high-salt mess snacks? Increase water by 300ml to avoid water retention bloating."
  ];

  return (
    <div className="space-y-6" id="water-tracker-content">
      {/* Date picker */}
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

        {streak > 0 && (
          <div className="px-4 py-2 bg-sage-light text-sage-dark rounded-2xl text-xs font-bold flex items-center gap-1.5 border border-natural-border shrink-0 animate-pulse">
            <Flame className="w-4 h-4 text-sage-dark fill-sage-dark" />
            <span>Hydration Streak: {streak} days!</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="water-grid">
        {/* Left: Glass graphic widget */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-natural-border shadow-sm flex flex-col items-center justify-center">
          <h3 className="font-extrabold text-forest-dark text-base mb-6 text-center w-full font-serif">Daily Hydration Tracker</h3>

          {/* Saturated Cup Graphic container */}
          <div className="relative w-36 h-48 bg-natural-bg/10 border-4 border-natural-border rounded-b-3xl rounded-t-lg overflow-hidden flex items-end justify-center shadow-inner" id="water-cup-glass">
            {/* Water liquid filler */}
            <div 
              className="w-full bg-gradient-to-t from-sage-medium to-sage-dark transition-all duration-700 opacity-85 flex items-center justify-center"
              style={{ height: `${waterPct}%` }}
            >
              {waterPct > 15 && (
                <span className="text-white text-xs font-bold text-center drop-shadow-xs">
                  {waterPct}%
                </span>
              )}
            </div>

            {/* Absolute overlay indicator */}
            <div className="absolute top-4 text-center">
              <span className="text-2xl font-extrabold text-forest-dark">{waterConsumed}</span>
              <span className="text-[10px] text-forest-gray block font-bold uppercase tracking-wider">/ {targetMl} ml</span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-3 mt-8">
            <button
              onClick={() => handleAddWater(250)}
              className="py-3 px-4 bg-sage-dark hover:bg-sage-medium text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Droplet className="w-4 h-4 fill-white" /> +1 Glass (250ml)
            </button>
            <button
              onClick={() => handleAddWater(500)}
              className="py-3 px-4 bg-forest-dark hover:bg-forest-gray text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Droplet className="w-4 h-4 fill-white" /> +1 Bottle (500ml)
            </button>
          </div>

          {waterConsumed > 0 && (
            <button
              onClick={handleResetWater}
              className="text-[10px] font-bold text-forest-gray hover:text-rose-600 cursor-pointer mt-4"
            >
              Reset logs for this date
            </button>
          )}
        </div>

        {/* Right: Custom ml form & Suggestions */}
        <div className="lg:col-span-7 space-y-6">
          {/* Custom ml form */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
            <h4 className="font-extrabold text-forest-dark text-sm mb-4 font-serif">Add Custom Hydration Log</h4>
            <div className="flex gap-3 text-xs">
              <input
                type="number"
                min="50"
                max="2000"
                step="50"
                value={customMl}
                onChange={(e) => setCustomMl(parseInt(e.target.value) || 200)}
                placeholder="Amount in ml"
                className="flex-1 px-4 py-2 border border-natural-border rounded-xl focus:outline-hidden font-bold bg-natural-bg/30 text-forest-dark"
              />
              <button
                onClick={() => handleAddWater(customMl)}
                className="px-6 py-2 bg-sage-light/60 text-sage-dark hover:bg-sage-light rounded-xl font-bold transition-all border border-natural-border cursor-pointer"
              >
                Log custom ml
              </button>
            </div>
          </div>

          {/* Coach water tips list */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
            <h4 className="font-extrabold text-forest-dark text-sm mb-3 flex items-center gap-2 font-serif">
              <Sparkles className="w-4 h-4 text-sage-dark animate-spin-slow" /> Hydro Coaching Tips
            </h4>
            <div className="space-y-3.5">
              {waterSuggestions.map((sug, idx) => (
                <div key={idx} className="flex gap-2.5 items-start text-xs text-forest-gray leading-relaxed">
                  <span className="p-1 bg-natural-bg/30 border border-natural-border rounded text-[9px] shrink-0 font-bold text-forest-dark">
                    {idx + 1}
                  </span>
                  <span>{sug}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
