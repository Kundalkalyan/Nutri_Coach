import React, { useState } from 'react';
import { UserProfile, BodyProgressEntry } from '../types';
import { Scale, Ruler, Sparkles, Plus, Image, ArrowRight, Camera, TrendingUp } from 'lucide-react';

interface ProgressTrackerProps {
  profile: UserProfile;
  progressLogs: BodyProgressEntry[];
  onUpdateProgressLogs: (logs: BodyProgressEntry[]) => void;
}

export default function ProgressTracker({
  profile,
  progressLogs,
  onUpdateProgressLogs
}: ProgressTrackerProps) {
  const [weight, setWeight] = useState<number>(profile.currentWeight);
  const [waist, setWaist] = useState<number>(85);
  const [chest, setChest] = useState<number>(100);
  const [arms, setArms] = useState<number>(36);
  const [thighs, setThighs] = useState<number>(56);
  const [fatPct, setFatPct] = useState<number>(20);
  const [photoUrl, setPhotoUrl] = useState<string>('');

  const [aiAnalysisResult, setAiAnalysisResult] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Submit weekly measurements
  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();

    const newEntry: BodyProgressEntry = {
      id: 'entry_' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      weight: parseFloat(Number(weight).toFixed(1)),
      waist: waist ? Number(waist) : undefined,
      chest: chest ? Number(chest) : undefined,
      arms: arms ? Number(arms) : undefined,
      thighs: thighs ? Number(thighs) : undefined,
      bodyFat: fatPct ? Number(fatPct) : undefined,
      photoUrl: photoUrl || undefined
    };

    onUpdateProgressLogs([...progressLogs, newEntry]);
    triggerToast('Progress check-in logged successfully!');
  };

  // Trigger AI progressive trajectory summarizer
  const handleTriggerAISummary = () => {
    setAnalyzing(true);
    setTimeout(() => {
      const weights = progressLogs.map(l => l.weight);
      if (weights.length === 0) {
        setAiAnalysisResult("Coach Analysis: Please log your first check-in to generate progressive weight trajectory logs!");
        setAnalyzing(false);
        return;
      }
      const initial = profile.currentWeight;
      const current = weights[weights.length - 1];
      const diff = parseFloat((current - initial).toFixed(1));

      if (profile.goal === 'lose_weight') {
        if (diff < 0) {
          setAiAnalysisResult(`Excellent trajectory, Pioneer! You have shed ${Math.abs(diff)} kg since starting. Your metabolic rate (BMR: ${profile.bmr} kcal) is functioning optimally. Try to keep protein high (${profile.proteinTarget}g) to minimize lean mass drop during this calorie deficit.`);
        } else {
          setAiAnalysisResult(`You are holding steady near your baseline starting weight. Ensure you are not underestimating calories in snack cooking oils. Try walking 8,000 steps daily to supplement energy expenditure.`);
        }
      } else {
        if (diff > 0) {
          setAiAnalysisResult(`Excellent muscle mass accumulation! You gained ${diff} kg. Keep focusing on gym strength progressive overloads. Ensure sufficient sleep (7-8 hours) for optimal repair.`);
        } else {
          setAiAnalysisResult(`Weight is holding steady. Boost your daily calories by adding 2 tbsp of peanut butter or a glass of sattu drink to meet your target calorie budget.`);
        }
      }
      setAnalyzing(false);
    }, 1000);
  };

  return (
    <div className="space-y-6 relative" id="progress-tab-content">
      {/* Floating Success Toast notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-sage-dark text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-lg border border-natural-border animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Intro info bar */}
      <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-forest-dark flex items-center gap-2 font-serif">
            <Ruler className="w-5 h-5 text-sage-dark" /> Body Metrics &amp; Weekly Check-In
          </h2>
          <p className="text-xs text-forest-gray mt-1">
            Log your circumferences and weights weekly to generate detailed AI trajectory reports.
          </p>
        </div>

        <button
          onClick={handleTriggerAISummary}
          disabled={analyzing}
          className="px-4 py-2 bg-forest-dark hover:bg-forest-gray disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-sage-light animate-pulse" />
          {analyzing ? 'Evaluating Trends...' : 'Generate AI Progress Summary'}
        </button>
      </div>

      {/* AI trajectory summary text box */}
      {aiAnalysisResult && (
        <div className="bg-sage-light/25 p-5 rounded-3xl border border-natural-border text-xs text-forest-dark leading-relaxed shadow-sm">
          <h4 className="font-extrabold text-forest-dark uppercase tracking-wider mb-1 flex items-center gap-1 font-serif">
            <Sparkles className="w-4 h-4 text-sage-dark" /> AI Coach Assessment
          </h4>
          <p className="italic text-forest-gray">&ldquo;{aiAnalysisResult}&rdquo;</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="progress-split-grid">
        {/* Left Side: Check-In Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
          <h3 className="font-extrabold text-forest-dark text-base mb-4 flex items-center gap-1.5 font-serif">
            <Scale className="w-4 h-4 text-sage-dark" /> Weekly Metrics Entry
          </h3>

          <form onSubmit={handleCheckIn} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-forest-dark">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={weight}
                  onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                  className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden font-bold bg-natural-bg/30 text-forest-dark focus:border-sage-dark"
                />
              </div>
              <div>
                <label className="block font-semibold text-forest-dark">Body Fat % (optional)</label>
                <input
                  type="number"
                  value={fatPct}
                  onChange={(e) => setFatPct(parseInt(e.target.value) || 0)}
                  placeholder="e.g. 18%"
                  className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden font-bold bg-natural-bg/30 text-forest-dark focus:border-sage-dark"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-forest-dark">Waist (cm)</label>
                <input
                  type="number"
                  value={waist}
                  onChange={(e) => setWaist(parseInt(e.target.value) || 0)}
                  placeholder="Waistline"
                  className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden text-center bg-natural-bg/30 text-forest-dark focus:border-sage-dark"
                />
              </div>
              <div>
                <label className="block font-semibold text-forest-dark">Chest (cm)</label>
                <input
                  type="number"
                  value={chest}
                  onChange={(e) => setChest(parseInt(e.target.value) || 0)}
                  placeholder="Chest"
                  className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden text-center bg-natural-bg/30 text-forest-dark focus:border-sage-dark"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-forest-dark">Arms (cm)</label>
                <input
                  type="number"
                  value={arms}
                  onChange={(e) => setArms(parseInt(e.target.value) || 0)}
                  placeholder="Arms"
                  className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden text-center bg-natural-bg/30 text-forest-dark focus:border-sage-dark"
                />
              </div>
              <div>
                <label className="block font-semibold text-forest-dark">Thighs (cm)</label>
                <input
                  type="number"
                  value={thighs}
                  onChange={(e) => setThighs(parseInt(e.target.value) || 0)}
                  placeholder="Thighs"
                  className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden text-center bg-natural-bg/30 text-forest-dark focus:border-sage-dark"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-forest-dark">Upload Check-In Photo URL (optional)</label>
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="mt-1 block w-full px-3 py-2.5 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark focus:border-sage-dark"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-sage-dark hover:bg-sage-medium text-white font-bold rounded-xl shadow-sm cursor-pointer transition-all text-xs"
            >
              Finalize Weekly Check-In
            </button>
          </form>
        </div>

        {/* Right Side: Before-After comparison & Historic logs list */}
        <div className="lg:col-span-7 space-y-6">
          {/* Before & After comparison simulation */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
            <h3 className="font-extrabold text-forest-dark text-base mb-4 flex items-center gap-1.5 font-serif">
              <Camera className="w-4 h-4 text-sage-dark" /> Before &amp; After Comparison
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-forest-gray uppercase tracking-wide block">Starting State</span>
                <div className="rounded-2xl overflow-hidden aspect-square relative bg-natural-bg/10 border border-natural-border flex items-center justify-center text-forest-gray text-xs">
                  <img
                    src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&q=80"
                    alt="Starting Snapshot"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-forest-dark/85 text-white rounded-lg text-[9px] font-bold">
                    Start ({profile.currentWeight} kg)
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-forest-gray uppercase tracking-wide block">Current Check-In</span>
                <div className="rounded-2xl overflow-hidden aspect-square relative bg-natural-bg/10 border border-natural-border flex items-center justify-center text-forest-gray text-xs">
                  <img
                    src={photoUrl || "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&q=80"}
                    alt="Current Snapshot"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-sage-dark text-white rounded-lg text-[9px] font-bold">
                    Current ({progressLogs.length > 0 ? progressLogs[progressLogs.length - 1].weight : profile.currentWeight} kg)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Historic Log listing */}
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm">
            <h3 className="font-extrabold text-forest-dark text-base mb-3 flex items-center gap-1.5 font-serif">
              <TrendingUp className="w-4 h-4 text-sage-dark" /> Historical Check-In Logs
            </h3>

            {progressLogs.length > 0 ? (
              <div className="divide-y divide-natural-border max-h-48 overflow-y-auto pr-1">
                {progressLogs.map((entry, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-forest-dark block font-serif">
                        {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="text-[10px] text-forest-gray">
                        {entry.waist ? `Waist: ${entry.waist}cm | ` : ''} {entry.arms ? `Arms: ${entry.arms}cm | ` : ''} {entry.bodyFat ? `Fat: ${entry.bodyFat}%` : ''}
                      </span>
                    </div>
                    <span className="font-bold text-sage-dark bg-sage-light/50 border border-natural-border px-2 py-1 rounded-lg text-[10px] shrink-0">
                      {entry.weight} kg
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-forest-gray italic">No historical check-ins logged yet. Log your metrics on the left.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
