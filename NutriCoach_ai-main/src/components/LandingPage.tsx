import { motion } from 'motion/react';
import { Shield, Sparkles, Utensils, MessageSquare, Flame, Droplet, Trophy, TrendingUp } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
  onLoginClick: () => void;
}

export default function LandingPage({ onStart, onLoginClick }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-natural-bg text-forest-dark font-sans" id="landing-page">
      {/* Header */}
      <header className="border-b border-natural-border bg-white/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-200 shadow-sm" id="landing-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5" id="landing-logo">
            <span className="p-2 rounded-xl bg-sage-dark text-white shadow-sm">
              <Flame className="w-5 h-5 animate-pulse" />
            </span>
            <span className="font-extrabold text-xl tracking-tight text-forest-dark font-serif">
              NutriCoach <span className="text-sage-medium font-sans">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-4" id="landing-actions">
            <button
              onClick={onLoginClick}
              className="text-sm font-semibold text-forest-gray hover:text-forest-dark transition-colors cursor-pointer px-3 py-1.5"
              id="login-btn-header"
            >
              Sign In
            </button>
            <button
              onClick={onStart}
              className="px-4 py-2 text-sm font-semibold text-white bg-sage-dark rounded-xl hover:bg-sage-medium transition-all cursor-pointer shadow-sm"
              id="signup-btn-header"
            >
              Join Free
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
          id="hero-intro"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sage-light border border-natural-border text-sage-dark text-xs font-semibold mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-sage-medium animate-spin-slow" />
            Designed for Indian Diet, Students, and Fitness Beginners
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-forest-dark tracking-tight leading-tight mb-6 font-serif">
            Your Ultimate AI Nutrition &amp; Fitness Partner
          </h1>
          <p className="text-lg text-forest-gray leading-relaxed mb-8 max-w-2xl mx-auto">
            Achieve weight goals with budget-friendly Indian diet plans, smart hostel mess hacks, daily custom workout routines, and instant <strong>AI food photo scanning</strong>.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16" id="hero-actions">
            <button
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-4 bg-sage-dark hover:bg-sage-medium text-white rounded-2xl font-bold shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all cursor-pointer text-base"
              id="hero-primary-btn"
            >
              Start Your Free Journey
            </button>
            <button
              onClick={onLoginClick}
              className="w-full sm:w-auto px-8 py-4 bg-white border border-natural-border hover:bg-sage-light/35 text-forest-dark rounded-2xl font-bold transition-all cursor-pointer text-base shadow-sm"
              id="hero-secondary-btn"
            >
              Log in to My Account
            </button>
          </div>
        </motion.div>

        {/* Features Bento Grid */}
        <div className="w-full py-12 border-t border-natural-border" id="landing-features">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-forest-dark mb-2 font-serif">Designed with Premium Features</h2>
            <p className="text-sm text-forest-gray">Every tool you need to stay accountable, healthy, and energized.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {/* Meal Tracker */}
            <div className="bg-white p-6 rounded-3xl border border-natural-border hover:border-sage-medium hover:shadow-md transition-all group shadow-sm">
              <div className="p-3 bg-sage-light rounded-2xl w-fit text-sage-dark group-hover:scale-110 transition-transform mb-5">
                <Utensils className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-forest-dark mb-2 font-serif">Calorie &amp; Meal Log</h3>
              <p className="text-sm text-forest-gray leading-relaxed">
                Log favorite breakfast, lunch, and dinners. Loaded with Indian recipes, Assamese thalis, poha, and hostel mess foods.
              </p>
            </div>

            {/* AI Assistant */}
            <div className="bg-white p-6 rounded-3xl border border-natural-border hover:border-sage-medium hover:shadow-md transition-all group shadow-sm">
              <div className="p-3 bg-sage-light rounded-2xl w-fit text-sage-medium group-hover:scale-110 transition-transform mb-5">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-forest-dark mb-2 font-serif">NutriCoach AI</h3>
              <p className="text-sm text-forest-gray leading-relaxed">
                Chat 24/7 with your smart coach. Perfect suggestions for high-protein, budget meal hacks, or kettle-friendly hostel alternatives.
              </p>
            </div>

            {/* AI Photo Analysis */}
            <div className="bg-white p-6 rounded-3xl border border-natural-border hover:border-sage-medium hover:shadow-md transition-all group shadow-sm">
              <div className="p-3 bg-sage-light rounded-2xl w-fit text-earth-orange group-hover:scale-110 transition-transform mb-5">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-forest-dark mb-2 font-serif">Meal Photo Analysis</h3>
              <p className="text-sm text-forest-gray leading-relaxed">
                Just snap or upload a meal image. NutriCoach automatically estimates foods, quantities, calories, and macros instantly.
              </p>
            </div>

            {/* Workout Tracker */}
            <div className="bg-white p-6 rounded-3xl border border-natural-border hover:border-sage-medium hover:shadow-md transition-all group shadow-sm">
              <div className="p-3 bg-sage-light rounded-2xl w-fit text-earth-gold group-hover:scale-110 transition-transform mb-5">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-forest-dark mb-2 font-serif">Workouts &amp; Cardio</h3>
              <p className="text-sm text-forest-gray leading-relaxed">
                Home exercises, yoga sequences, strength plans, and custom sets tailored for busy schedules or restricted small rooms.
              </p>
            </div>

            {/* Hydration Tracker */}
            <div className="bg-white p-6 rounded-3xl border border-natural-border hover:border-sage-medium hover:shadow-md transition-all group shadow-sm">
              <div className="p-3 bg-sage-light rounded-2xl w-fit text-sage-dark group-hover:scale-110 transition-transform mb-5">
                <Droplet className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-forest-dark mb-2 font-serif">Water Intake tracker</h3>
              <p className="text-sm text-forest-gray leading-relaxed">
                Never neglect hydration. Log in 1-click, maintain your streak, and view hydration suggestions throughout the day.
              </p>
            </div>

            {/* Body Progress */}
            <div className="bg-white p-6 rounded-3xl border border-natural-border hover:border-sage-medium hover:shadow-md transition-all group shadow-sm">
              <div className="p-3 bg-sage-light rounded-2xl w-fit text-earth-orange group-hover:scale-110 transition-transform mb-5">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-forest-dark mb-2 font-serif">Progress Logs</h3>
              <p className="text-sm text-forest-gray leading-relaxed">
                Log weights, waistline, arms, thighs, and before-after photos. Get summaries of your metric trends with smart AI coaching.
              </p>
            </div>

            {/* Habits and challenges */}
            <div className="bg-white p-6 rounded-3xl border border-natural-border hover:border-sage-medium hover:shadow-md transition-all group shadow-sm">
              <div className="p-3 bg-sage-light rounded-2xl w-fit text-earth-gold group-hover:scale-110 transition-transform mb-5">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-forest-dark mb-2 font-serif">Habits &amp; Challenges</h3>
              <p className="text-sm text-forest-gray leading-relaxed">
                Participate in No Sugar, walk 8000 steps, or early sleep habits. Earn badges and boost your weekly accountability score.
              </p>
            </div>

            {/* Weekly AI Reports */}
            <div className="bg-white p-6 rounded-3xl border border-natural-border hover:border-sage-medium hover:shadow-md transition-all group shadow-sm">
              <div className="p-3 bg-sage-light rounded-2xl w-fit text-sage-medium group-hover:scale-110 transition-transform mb-5">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-forest-dark mb-2 font-serif">Weekly Coach Reports</h3>
              <p className="text-sm text-forest-gray leading-relaxed">
                Compile weekly calories, averages, protein scores, and water intake into highly detailed, smart weekly progress logs.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-natural-border py-12" id="landing-footer-main">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-sage-dark text-white">
              <Flame className="w-4 h-4" />
            </span>
            <span className="font-bold text-sm tracking-tight text-forest-dark font-serif">
              NutriCoach AI
            </span>
          </div>
          <p className="text-xs text-forest-gray">
            &copy; 2026 NutriCoach AI. Crafted securely with Gemini 3.5. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
