import React, { useState } from 'react';
import { UserProfile, MealLog, FoodItem } from '../types';
import { INDIAN_FOOD_DATABASE } from '../data';
import { 
  Plus, 
  Trash2, 
  Search, 
  Star, 
  Copy, 
  RotateCcw, 
  ChevronRight, 
  UtensilsCrossed, 
  Flame, 
  Edit3, 
  Check, 
  AlertTriangle 
} from 'lucide-react';

interface MealTrackerProps {
  profile: UserProfile;
  mealLogs: MealLog[];
  onUpdateMealLogs: (logs: MealLog[]) => void;
}

export default function MealTracker({ profile, mealLogs, onUpdateMealLogs }: MealTrackerProps) {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [activeMealType, setActiveMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<FoodItem[]>([]);
  
  // Custom Food Form State
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customQty, setCustomQty] = useState(1);
  const [customUnit, setCustomUnit] = useState('serving');
  const [customCals, setCustomCals] = useState(150);
  const [customProt, setCustomProt] = useState(5);
  const [customCarb, setCustomCarb] = useState(20);
  const [customFat, setCustomFat] = useState(3);
  const [customFiber, setCustomFiber] = useState(1);
  const [customSugar, setCustomSugar] = useState(1);
  const [customSod, setCustomSod] = useState(120);

  // Editing state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingQty, setEditingQty] = useState<number>(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // 1. Get logged meals for selected date
  const dayLogs = mealLogs.filter((log) => log.date === selectedDate);
  const mealsMap = {
    breakfast: dayLogs.find((l) => l.type === 'breakfast')?.items || [],
    lunch: dayLogs.find((l) => l.type === 'lunch')?.items || [],
    dinner: dayLogs.find((l) => l.type === 'dinner')?.items || [],
    snack: dayLogs.find((l) => l.type === 'snack')?.items || []
  };

  // Search filter
  const filteredDatabase = INDIAN_FOOD_DATABASE.filter((food) =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 2. Compute grand totals for selected date
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  Object.values(mealsMap).forEach((items) => {
    items.forEach((item) => {
      totalCalories += (item.calories * item.quantity);
      totalProtein += (item.protein * item.quantity);
      totalCarbs += (item.carbs * item.quantity);
      totalFat += (item.fat * item.quantity);
    });
  });

  totalCalories = Math.round(totalCalories);
  totalProtein = Math.round(totalProtein);
  totalCarbs = Math.round(totalCarbs);
  totalFat = Math.round(totalFat);

  const isExceeded = totalCalories > profile.dailyCalorieTarget;

  // Add Item to active meal log
  const handleAddItem = (food: Omit<FoodItem, 'id'>) => {
    const newItem: FoodItem = {
      ...food,
      id: 'f_log_' + Date.now() + Math.random().toString(36).substr(2, 4)
    };

    let existingLog = mealLogs.find((l) => l.date === selectedDate && l.type === activeMealType);
    let updatedLogs: MealLog[];

    if (existingLog) {
      const updatedItems = [...existingLog.items, newItem];
      updatedLogs = mealLogs.map((l) =>
        l.date === selectedDate && l.type === activeMealType ? { ...l, items: updatedItems } : l
      );
    } else {
      const newLog: MealLog = {
        id: 'log_' + Date.now(),
        date: selectedDate,
        type: activeMealType,
        items: [newItem]
      };
      updatedLogs = [...mealLogs, newLog];
    }

    onUpdateMealLogs(updatedLogs);
  };

  // Delete logged item
  const handleDeleteItem = (mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack', itemId: string) => {
    const updatedLogs = mealLogs.map((l) => {
      if (l.date === selectedDate && l.type === mealType) {
        return {
          ...l,
          items: l.items.filter((item) => item.id !== itemId)
        };
      }
      return l;
    }).filter(l => l.items.length > 0); // remove empty category logs

    onUpdateMealLogs(updatedLogs);
  };

  // Save/Toggle Favorite
  const handleToggleFavorite = (food: Omit<FoodItem, 'id'>) => {
    const isFav = favorites.some((f) => f.name === food.name);
    if (isFav) {
      setFavorites(favorites.filter((f) => f.name !== food.name));
    } else {
      setFavorites([...favorites, { ...food, id: 'fav_' + Date.now() }]);
    }
  };

  // Add custom food submit
  const handleAddCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    const customFood: Omit<FoodItem, 'id'> = {
      name: customName,
      quantity: customQty,
      unit: customUnit,
      calories: customCals,
      protein: customProt,
      carbs: customCarb,
      fat: customFat,
      fiber: customFiber,
      sugar: customSugar,
      sodium: customSod,
      isFavorite: false
    };

    handleAddItem(customFood);
    setShowCustomForm(false);
    // Reset Form
    setCustomName('');
    setCustomQty(1);
    setCustomCals(150);
    setCustomProt(5);
    setCustomCarb(20);
    setCustomFat(3);
  };

  // Start Edit quantity
  const startEditItem = (item: FoodItem) => {
    setEditingItemId(item.id);
    setEditingQty(item.quantity);
  };

  // Save Edit quantity
  const saveEditItem = (mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack', itemId: string) => {
    const updatedLogs = mealLogs.map((l) => {
      if (l.date === selectedDate && l.type === mealType) {
        return {
          ...l,
          items: l.items.map((it) => (it.id === itemId ? { ...it, quantity: Number(editingQty) || 1 } : it))
        };
      }
      return l;
    });
    onUpdateMealLogs(updatedLogs);
    setEditingItemId(null);
  };

  // Repeat yesterday's meals
  const handleRepeatYesterday = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const yesterdayLogs = mealLogs.filter((l) => l.date === yesterdayStr);
    if (yesterdayLogs.length === 0) {
      triggerToast("No meals were logged yesterday to repeat.");
      return;
    }

    // Map yesterday logs to today logs
    const repeatedLogs = yesterdayLogs.map((l) => ({
      id: 'log_rep_' + Date.now() + Math.random().toString(36).substr(2, 4),
      date: selectedDate,
      type: l.type,
      items: l.items.map((item) => ({
        ...item,
        id: 'f_log_' + Date.now() + Math.random().toString(36).substr(2, 4)
      }))
    }));

    // Filter out existing logs of selected date to avoid duplication
    const otherLogs = mealLogs.filter((l) => l.date !== selectedDate);
    onUpdateMealLogs([...otherLogs, ...repeatedLogs]);
    triggerToast("Copied yesterday's meals successfully to today!");
  };

  // Copy whole day meal to another day (e.g. tomorrow)
  const handleCopyToTomorrow = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const currentDayLogs = mealLogs.filter((l) => l.date === selectedDate);
    if (currentDayLogs.length === 0) {
      triggerToast("No meals are logged on this date to copy.");
      return;
    }

    const copiedLogs = currentDayLogs.map((l) => ({
      id: 'log_cp_' + Date.now() + Math.random().toString(36).substr(2, 4),
      date: tomorrowStr,
      type: l.type,
      items: l.items.map((item) => ({
        ...item,
        id: 'f_log_' + Date.now() + Math.random().toString(36).substr(2, 4)
      }))
    }));

    const otherLogs = mealLogs.filter((l) => l.date !== tomorrowStr);
    onUpdateMealLogs([...otherLogs, ...copiedLogs]);
    triggerToast(`Copied selected day's meals successfully to tomorrow (${tomorrowStr})!`);
  };

  return (
    <div className="space-y-6 relative" id="meal-tracker-container">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-sage-dark text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-md border border-natural-border flex items-center gap-2 animate-pulse">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Date Picker and Quick Copy actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-white border border-natural-border rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-forest-gray uppercase tracking-wide">Selected Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 border border-natural-border rounded-xl text-xs font-bold text-forest-dark bg-natural-bg/30 focus:outline-hidden focus:border-sage-dark"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto" id="log-quick-actions">
          <button
            onClick={handleRepeatYesterday}
            className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-bold bg-sage-light/20 hover:bg-sage-light/50 text-forest-gray rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-natural-border"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Repeat Yesterday
          </button>
          <button
            onClick={handleCopyToTomorrow}
            className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-bold bg-sage-light/60 hover:bg-sage-light text-forest-dark rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-natural-border"
          >
            <Copy className="w-3.5 h-3.5" /> Copy to Tomorrow
          </button>
        </div>
      </div>

      {/* Target warning banner */}
      {isExceeded && (
        <div className="rounded-2xl bg-rose-50 border border-rose-100 p-4 text-xs text-rose-800 flex items-start gap-2.5" id="warning-limit-exceeded">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
          <div>
            <strong className="block font-bold mb-0.5">Calorie Limit Exceeded!</strong>
            <span>Your intake is at {totalCalories} kcal, exceeding your coach recommended target of {profile.dailyCalorieTarget} kcal. Try choosing high-volume, low-calorie foods such as cucumbers or plain sprouts.</span>
          </div>
        </div>
      )}

      {/* Main Logging Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="meal-tracker-grid">
        {/* Left Side: Category tabs & Logged items */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm" id="logged-meals-panel">
            <h3 className="font-extrabold text-forest-dark text-base mb-6 flex justify-between items-center font-serif">
              <span>Today&apos;s Nutrition Summary</span>
              <span className="text-xs font-bold text-forest-gray">Total: {totalCalories} / {profile.dailyCalorieTarget} kcal</span>
            </h3>

            {/* Meal Category logs */}
            <div className="space-y-4">
              {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((mType) => {
                const items = mealsMap[mType];
                const mCals = Math.round(items.reduce((sum, item) => sum + (item.calories * item.quantity), 0));
                const mProtein = Math.round(items.reduce((sum, item) => sum + (item.protein * item.quantity), 0));

                return (
                  <div key={mType} className="border border-natural-border rounded-2xl overflow-hidden bg-natural-bg/10">
                    {/* Category Header */}
                    <div 
                      onClick={() => setActiveMealType(mType)}
                      className={`p-4 flex items-center justify-between cursor-pointer transition-colors ${
                        activeMealType === mType ? 'bg-sage-light/40 border-b border-natural-border' : 'hover:bg-natural-bg/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          mType === 'breakfast' ? 'bg-sage-medium' :
                          mType === 'lunch' ? 'bg-sage-dark' :
                          mType === 'dinner' ? 'bg-forest-gray' : 'bg-forest-dark'
                        }`} />
                        <span className="text-sm font-extrabold capitalize text-forest-dark">{mType}</span>
                        <span className="text-[10px] font-bold text-forest-gray">({items.length} items)</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-forest-dark">{mCals} kcal</span>
                        <span className="text-[10px] font-semibold text-forest-gray">P: {mProtein}g</span>
                        <ChevronRight className="w-4 h-4 text-forest-gray" />
                      </div>
                    </div>

                    {/* Category Items list */}
                    {items.length > 0 ? (
                      <div className="p-3 divide-y divide-natural-border bg-white">
                        {items.map((item) => (
                          <div key={item.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                            <div className="flex-1">
                              <span className="font-bold text-forest-dark block">{item.name}</span>
                              <span className="text-[10px] text-forest-gray">
                                {item.quantity} {item.unit} &bull; P: {Math.round(item.protein * item.quantity)}g | C: {Math.round(item.carbs * item.quantity)}g | F: {Math.round(item.fat * item.quantity)}g
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {editingItemId === item.id ? (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="number"
                                    min="0.1"
                                    step="0.1"
                                    value={editingQty}
                                    onChange={(e) => setEditingQty(parseFloat(e.target.value) || 1)}
                                    className="w-12 px-1 py-0.5 border border-natural-border rounded text-center text-xs focus:outline-hidden bg-natural-bg/30 text-forest-dark"
                                  />
                                  <button
                                    onClick={() => saveEditItem(mType, item.id)}
                                    className="p-1 bg-sage-dark text-white rounded hover:bg-sage-medium cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <span className="font-bold text-forest-dark">{Math.round(item.calories * item.quantity)} kcal</span>
                                  <button
                                    onClick={() => startEditItem(item)}
                                    className="p-1 text-forest-gray hover:text-sage-dark hover:bg-sage-light/30 rounded-lg cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}

                              <button
                                onClick={() => handleDeleteItem(mType, item.id)}
                                className="p-1 text-forest-gray hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center bg-white text-xs text-forest-gray italic">
                        No food added for {mType} yet. Search our Indian database on the right to log.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Database lookup / custom form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-natural-border shadow-sm" id="food-database-panel">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-forest-dark text-base font-serif">Add food to {activeMealType.toUpperCase()}</h3>
              <button
                onClick={() => setShowCustomForm(!showCustomForm)}
                className="text-xs font-bold text-sage-dark hover:text-sage-medium cursor-pointer"
              >
                {showCustomForm ? 'View Database' : '+ Custom Food'}
              </button>
            </div>

            {showCustomForm ? (
              /* Custom Food Form */
              <form onSubmit={handleAddCustomFood} className="space-y-4 text-xs" id="custom-food-form">
                <div>
                  <label className="block font-semibold text-forest-dark">Food Name</label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Masala Omelette"
                    className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-forest-dark">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={customQty}
                      onChange={(e) => setCustomQty(parseInt(e.target.value) || 1)}
                      className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-forest-dark">Unit</label>
                    <input
                      type="text"
                      value={customUnit}
                      onChange={(e) => setCustomUnit(e.target.value)}
                      placeholder="plate / cup / g"
                      className="mt-1 block w-full px-3 py-2 border border-natural-border rounded-xl focus:outline-hidden bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block font-semibold text-forest-dark">Calories</label>
                    <input
                      type="number"
                      value={customCals}
                      onChange={(e) => setCustomCals(parseInt(e.target.value) || 0)}
                      className="mt-1 block w-full p-1 border border-natural-border rounded-lg text-center bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-forest-dark">Protein (g)</label>
                    <input
                      type="number"
                      value={customProt}
                      onChange={(e) => setCustomProt(parseInt(e.target.value) || 0)}
                      className="mt-1 block w-full p-1 border border-natural-border rounded-lg text-center bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-forest-dark">Carbs (g)</label>
                    <input
                      type="number"
                      value={customCarb}
                      onChange={(e) => setCustomCarb(parseInt(e.target.value) || 0)}
                      className="mt-1 block w-full p-1 border border-natural-border rounded-lg text-center bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-forest-dark">Fat (g)</label>
                    <input
                      type="number"
                      value={customFat}
                      onChange={(e) => setCustomFat(parseInt(e.target.value) || 0)}
                      className="mt-1 block w-full p-1 border border-natural-border rounded-lg text-center bg-natural-bg/30 text-forest-dark"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-sage-dark hover:bg-sage-medium text-white font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                >
                  Save and Add Custom Meal
                </button>
              </form>
            ) : (
              /* Indian database search and favorite filters */
              <div className="space-y-4">
                <div className="relative">
                  <Search className="w-4 h-4 text-forest-gray absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 30+ Indian foods (e.g., Dal, Sattu, Roti)..."
                    className="w-full pl-9 pr-3 py-2 border border-natural-border rounded-xl focus:outline-hidden text-xs bg-natural-bg/30 text-forest-dark"
                  />
                </div>

                {/* Database List */}
                <div className="max-h-80 overflow-y-auto divide-y divide-natural-border pr-1">
                  {filteredDatabase.map((food, idx) => {
                    const isFav = favorites.some((f) => f.name === food.name);
                    return (
                      <div key={idx} className="py-2.5 flex items-center justify-between text-xs group">
                        <div className="flex-1">
                          <span className="font-bold text-forest-dark">{food.name}</span>
                          <span className="text-[10px] text-forest-gray block mt-0.5">
                            Serving: 1 {food.unit} &bull; P: {food.protein}g | C: {food.carbs}g | F: {food.fat}g
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-forest-dark shrink-0">{food.calories} kcal</span>
                          
                          {/* Toggle Favorite Star */}
                          <button
                            type="button"
                            onClick={() => handleToggleFavorite(food)}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                              isFav ? 'text-amber-500 hover:bg-sage-light/40' : 'text-forest-gray/40 hover:text-amber-500 hover:bg-sage-light/20'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-500' : ''}`} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleAddItem(food)}
                            className="p-1.5 bg-sage-light/60 text-sage-dark hover:bg-sage-dark hover:text-white rounded-lg transition-all cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
