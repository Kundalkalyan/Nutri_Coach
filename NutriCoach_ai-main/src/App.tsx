import { useState, useEffect } from 'react';
import { 
  UserProfile, 
  MealLog, 
  WorkoutLog, 
  WaterLog, 
  BodyProgressEntry, 
  Habit 
} from './types';
import { 
  INITIAL_PROFILE, 
  INITIAL_HABITS, 
  INITIAL_MEAL_LOGS, 
  INITIAL_WORKOUT_LOGS, 
  INITIAL_WATER_LOGS, 
  INITIAL_PROGRESS_LOGS 
} from './data';

// Components
import LandingPage from './components/LandingPage';
import Auth from './components/Auth';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import MealTracker from './components/MealTracker';
import MealPhotoAnalysis from './components/MealPhotoAnalysis';
import MealPlanner from './components/MealPlanner';
import WorkoutTracker from './components/WorkoutTracker';
import WaterTracker from './components/WaterTracker';
import HabitsChallenges from './components/HabitsChallenges';
import WeeklyReport from './components/WeeklyReport';
import AICoachChat from './components/AICoachChat';
import ProfilePage from './components/ProfilePage';

// Icons
import { 
  LayoutDashboard, 
  Utensils, 
  Camera, 
  Sparkles, 
  Dumbbell, 
  Droplet, 
  CheckSquare, 
  Bot, 
  Calendar, 
  User, 
  LogOut, 
  Menu, 
  X,
  Award
} from 'lucide-react';

export default function App() {
  // Navigation & Screen States
  const [currentScreen, setCurrentScreen] = useState<'landing' | 'auth' | 'onboarding' | 'main'>('landing');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Core Data States (Load from LocalStorage or fallback to initial data)
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [progressLogs, setProgressLogs] = useState<BodyProgressEntry[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('nutricoach_profile');
      const savedMeals = localStorage.getItem('nutricoach_meals');
      const savedWorkouts = localStorage.getItem('nutricoach_workouts');
      const savedWater = localStorage.getItem('nutricoach_water');
      const savedProgress = localStorage.getItem('nutricoach_progress');
      const savedHabits = localStorage.getItem('nutricoach_habits');

      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile);
        setProfile(parsedProfile);
        setCurrentScreen(parsedProfile.isOnboardingComplete ? 'main' : 'onboarding');
      }

      setMealLogs(savedMeals ? JSON.parse(savedMeals) : INITIAL_MEAL_LOGS);
      setWorkoutLogs(savedWorkouts ? JSON.parse(savedWorkouts) : INITIAL_WORKOUT_LOGS);
      setWaterLogs(savedWater ? JSON.parse(savedWater) : INITIAL_WATER_LOGS);
      setProgressLogs(savedProgress ? JSON.parse(savedProgress) : INITIAL_PROGRESS_LOGS);
      setHabits(savedHabits ? JSON.parse(savedHabits) : INITIAL_HABITS);
    } catch (e) {
      console.error("Error reading localStorage", e);
      // fallback
      setMealLogs(INITIAL_MEAL_LOGS);
      setWorkoutLogs(INITIAL_WORKOUT_LOGS);
      setWaterLogs(INITIAL_WATER_LOGS);
      setProgressLogs(INITIAL_PROGRESS_LOGS);
      setHabits(INITIAL_HABITS);
    }
  }, []);

  // Save states to localstorage on changes
  useEffect(() => {
    if (profile) {
      localStorage.setItem('nutricoach_profile', JSON.stringify(profile));
    }
  }, [profile]);

  const handleUpdateMealLogs = (newLogs: MealLog[]) => {
    setMealLogs(newLogs);
    localStorage.setItem('nutricoach_meals', JSON.stringify(newLogs));
  };

  const handleUpdateWorkoutLogs = (newLogs: WorkoutLog[]) => {
    setWorkoutLogs(newLogs);
    localStorage.setItem('nutricoach_workouts', JSON.stringify(newLogs));
  };

  const handleUpdateWaterLogs = (newLogs: WaterLog[]) => {
    setWaterLogs(newLogs);
    localStorage.setItem('nutricoach_water', JSON.stringify(newLogs));
  };

  const handleUpdateProgressLogs = (newLogs: BodyProgressEntry[]) => {
    setProgressLogs(newLogs);
    localStorage.setItem('nutricoach_progress', JSON.stringify(newLogs));
  };

  const handleUpdateHabits = (newHabits: Habit[]) => {
    setHabits(newHabits);
    localStorage.setItem('nutricoach_habits', JSON.stringify(newHabits));
  };

  // Auth Screen Triggers
  const handleAuthSuccess = (uProfile: UserProfile | null) => {
  if (!uProfile) {
    // New/real account with no saved profile yet → send to onboarding
    setProfile(null);
    setCurrentScreen('onboarding');
    return;
  }

  setProfile(uProfile);
  if (uProfile.isOnboardingComplete) {
    setCurrentScreen('main');
    setActiveTab('dashboard');
  } else {
    setCurrentScreen('onboarding');
  }
};

  // Onboarding Screen trigger
  const handleOnboardingComplete = (finalProfile: UserProfile) => {
    setProfile(finalProfile);
    setCurrentScreen('main');
    setActiveTab('dashboard');
  };

  // Logout trigger
  const handleLogout = () => {
    if (confirm("Are you sure you want to log out of your session?")) {
      localStorage.removeItem('nutricoach_profile');
      setProfile(null);
      setCurrentScreen('landing');
    }
  };

  // Render Screens
  if (currentScreen === 'landing') {
    return (
      <LandingPage 
        onStart={() => setCurrentScreen('auth')} 
        onLoginClick={() => setCurrentScreen('auth')}
      />
    );
  }

  if (currentScreen === 'auth') {
    return (
      <Auth 
        onAuthSuccess={handleAuthSuccess} 
        onBackToLanding={() => setCurrentScreen('landing')} 
      />
    );
  }

  if (currentScreen === 'onboarding') {
    return (
      <Onboarding 
        onComplete={handleOnboardingComplete} 
        onCancel={() => setCurrentScreen('landing')}
      />
    );
  }

  // Sidebar Tabs Config
  const sidebarTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'meals', label: 'Meal Tracker', icon: Utensils },
    { id: 'photo-analysis', label: 'AI Photo Analysis', icon: Camera },
    { id: 'planner', label: 'AI Meal Planner', icon: Sparkles },
    { id: 'workout', label: 'Workout Tracker', icon: Dumbbell },
    { id: 'water', label: 'Water Tracker', icon: Droplet },
    { id: 'habits', label: 'Habits & Challenges', icon: CheckSquare },
    { id: 'weekly-report', label: 'Weekly AI Report', icon: Calendar },
    { id: 'coach-chat', label: 'AI Coach Chat', icon: Bot },
    { id: 'profile', label: 'Profile & Targets', icon: User },
  ];

  const activeTabLabel = sidebarTabs.find(t => t.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-natural-bg text-forest-dark font-sans flex" id="nutricoach-app-root">
      {/* 1. Left Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white shrink-0 h-screen sticky top-0 border-r border-natural-border z-30 justify-between p-4">
        <div className="flex flex-col flex-1 min-h-0">
          {/* Logo brand */}
          <div className="h-16 px-2 border-b border-natural-border flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-sage-dark rounded-xl flex items-center justify-center text-white font-serif italic text-2xl">
              N
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-forest-dark block">NutriCoach <span className="text-sage-medium">AI</span></span>
              <span className="text-[9px] text-forest-gray block font-bold leading-none uppercase tracking-wider">Gym &amp; Mess Companion</span>
            </div>
          </div>

          {/* Navigation Links list */}
          <nav className="flex-1 overflow-y-auto px-1 py-4 space-y-1">
            {sidebarTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 text-left cursor-pointer ${
                    isActive 
                      ? 'bg-sage-light text-forest-dark border-l-4 border-sage-dark' 
                      : 'text-forest-gray hover:text-forest-dark hover:bg-sage-light/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sage-dark' : 'text-forest-gray'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User footer controls */}
        <div className="p-2 border-t border-natural-border bg-sage-light/30 rounded-2xl mt-4">
          <div className="flex items-center justify-between gap-2 p-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sage-dark text-white flex items-center justify-center text-xs font-serif italic">
                {profile?.name[0] || 'U'}
              </div>
              <div className="min-w-0">
                <span className="font-bold text-[11px] text-forest-dark block truncate leading-tight">{profile?.name}</span>
                <span className="text-[9px] text-sage-medium block font-bold truncate">Level {Math.floor((profile?.dailyCalorieTarget || 2000) / 1000)}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 hover:bg-sage-light hover:text-earth-orange rounded-xl transition-all text-forest-gray cursor-pointer"
              title="Logout session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Responsive Mobile Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)}>
          <aside className="w-64 bg-white border-r border-natural-border h-full flex flex-col justify-between p-4" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="h-16 px-2 border-b border-natural-border flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-sage-dark rounded-lg flex items-center justify-center text-white font-serif italic text-lg">
                    N
                  </div>
                  <span className="font-extrabold text-sm text-forest-dark uppercase tracking-tight">NutriCoach</span>
                </div>
                <button onClick={() => setIsSidebarOpen(false)} className="p-1.5 bg-sage-light hover:bg-sage-light/80 text-forest-gray rounded-xl cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="px-1 py-4 space-y-1">
                {sidebarTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setIsSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                        isActive 
                          ? 'bg-sage-light text-forest-dark border-l-4 border-sage-dark' 
                          : 'text-forest-gray hover:text-forest-dark hover:bg-sage-light/60'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sage-dark' : 'text-forest-gray'}`} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="p-2 border-t border-natural-border">
              <button
                onClick={handleLogout}
                className="w-full py-2 bg-sage-light hover:bg-earth-orange hover:text-white text-earth-orange rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> Logout Session
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. Main Content Stage */}
      <div className="flex-1 flex flex-col min-w-0" id="main-content-stage">
        {/* Responsive mobile header banner */}
        <header className="lg:hidden h-16 bg-white border-b border-natural-border px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 bg-sage-light hover:bg-sage-light/80 border border-natural-border rounded-xl text-forest-dark cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-sm text-forest-dark tracking-tight">{activeTabLabel}</span>
          </div>

          <div className="w-8 h-8 rounded-lg bg-sage-dark text-white flex items-center justify-center text-xs font-serif italic">
            {profile?.name[0]}
          </div>
        </header>

        {/* Content body wrapper */}
        <main className="p-4 md:p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && profile && (
            <Dashboard 
              profile={profile} 
              mealLogs={mealLogs} 
              workoutLogs={workoutLogs} 
              waterLogs={waterLogs} 
              progressLogs={progressLogs} 
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'meals' && profile && (
            <MealTracker 
              profile={profile} 
              mealLogs={mealLogs} 
              onUpdateMealLogs={handleUpdateMealLogs} 
            />
          )}

          {activeTab === 'photo-analysis' && profile && (
            <MealPhotoAnalysis 
              profile={profile} 
              mealLogs={mealLogs} 
              onUpdateMealLogs={handleUpdateMealLogs}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'planner' && profile && (
            <MealPlanner 
              profile={profile} 
              mealLogs={mealLogs} 
              onUpdateMealLogs={handleUpdateMealLogs} 
            />
          )}

          {activeTab === 'workout' && profile && (
            <WorkoutTracker 
              profile={profile} 
              workoutLogs={workoutLogs} 
              onUpdateWorkoutLogs={handleUpdateWorkoutLogs} 
            />
          )}

          {activeTab === 'water' && profile && (
            <WaterTracker 
              profile={profile} 
              waterLogs={waterLogs} 
              onUpdateWaterLogs={handleUpdateWaterLogs} 
            />
          )}

          {activeTab === 'habits' && profile && (
            <HabitsChallenges 
              profile={profile} 
              habits={habits} 
              onUpdateHabits={handleUpdateHabits} 
            />
          )}

          {activeTab === 'weekly-report' && profile && (
            <WeeklyReport 
              profile={profile} 
              mealLogs={mealLogs} 
              workoutLogs={workoutLogs} 
            />
          )}

          {activeTab === 'coach-chat' && profile && (
            <AICoachChat 
              profile={profile} 
              mealLogs={mealLogs} 
              workoutLogs={workoutLogs} 
            />
          )}

          {activeTab === 'profile' && profile && (
            <ProfilePage 
              profile={profile} 
              onUpdateProfile={setProfile} 
            />
          )}
        </main>
      </div>
    </div>
  );
}
