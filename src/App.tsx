import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  Filter, 
  Plus, 
  Search, 
  CheckCircle2, 
  Flame, 
  Layers, 
  Clock, 
  RotateCcw,
  SlidersHorizontal,
  Archive
} from 'lucide-react';
import { ensureAuth, auth, saveUserProfileInFirestore } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  subscribeToHabits, 
  subscribeToLogsForDate, 
  subscribeToLogsRange, 
  createHabit, 
  updateHabit, 
  deleteHabit, 
  updateHabitLog, 
  seedDefaultHabits, 
  formatDate 
} from './services/habitService';
import { Habit, HabitLog, HabitCategory, TimeOfDay, UserProfile, CATEGORIES } from './types/habit';

import { Navbar } from './components/Navbar';
import { DateHeader } from './components/DateHeader';
import { HabitCard } from './components/HabitCard';
import { AddEditHabitModal } from './components/AddEditHabitModal';
import { StatsDashboard } from './components/StatsDashboard';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { AuthModal } from './components/AuthModal';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logsForDate, setLogsForDate] = useState<Record<string, HabitLog>>({});
  const [logsRange, setLogsRange] = useState<HabitLog[]>([]);

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentTab, setCurrentTab] = useState<'daily' | 'stats' | 'manage'>('daily');

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [timeOfDayFilter, setTimeOfDayFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showArchived, setShowArchived] = useState<boolean>(false);

  // Modals & PWA
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  // 1. Initialize & Listen to Firebase Auth
  useEffect(() => {
    // First ensure there is at least an anonymous user or existing session
    ensureAuth().catch(err => {
      console.error('Failed to authenticate initial user:', err);
    });

    const unsubscribeAuth = onAuthStateChanged(auth, (authUser) => {
      if (authUser) {
        setUser({
          uid: authUser.uid,
          email: authUser.email,
          displayName: authUser.displayName,
          photoURL: authUser.photoURL,
          isAnonymous: authUser.isAnonymous,
        });

        if (!authUser.isAnonymous) {
          saveUserProfileInFirestore(authUser);
        }

        // Seed starter habits if brand new user
        seedDefaultHabits(authUser.uid);
      } else {
        setUser(null);
      }
    });

    // Online/Offline listener
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // PWA Install Prompt Listener
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      unsubscribeAuth();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // 2. Realtime Subscriptions for Habits
  useEffect(() => {
    if (!user) return;
    const unsubHabits = subscribeToHabits(user.uid, (data) => {
      setHabits(data);
    });
    return () => unsubHabits();
  }, [user]);

  // 3. Realtime Subscription for Selected Date Logs
  const selectedDateStr = useMemo(() => formatDate(selectedDate), [selectedDate]);

  useEffect(() => {
    if (!user) return;
    const unsubLogs = subscribeToLogsForDate(user.uid, selectedDateStr, (data) => {
      setLogsForDate(data);
    });
    return () => unsubLogs();
  }, [user, selectedDateStr]);

  // 4. Realtime Subscription for Last 30 Days Logs (Stats)
  useEffect(() => {
    if (!user) return;
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    const unsubRange = subscribeToLogsRange(
      user.uid,
      formatDate(thirtyDaysAgo),
      formatDate(today),
      (data) => setLogsRange(data)
    );
    return () => unsubRange();
  }, [user]);

  // PWA Install Action
  const handleInstallPwa = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted PWA installation');
        }
        setDeferredPrompt(null);
      });
    }
  };

  // Habit CRUD Handlers
  const handleSaveHabit = async (habitData: Omit<Habit, 'id' | 'userId' | 'currentStreak' | 'bestStreak' | 'createdAt'>) => {
    if (!user) return;
    if (editingHabit) {
      await updateHabit(editingHabit.id, habitData);
    } else {
      await createHabit(user.uid, habitData);
    }
    setEditingHabit(null);
  };

  const handleDeleteHabit = async (habitId: string) => {
    if (!user) return;
    if (window.confirm('¿Estás seguro de que deseas eliminar este hábito?')) {
      await deleteHabit(habitId, user.uid);
    }
  };

  const handleArchiveHabit = async (habitId: string, archiveStatus: boolean) => {
    await updateHabit(habitId, { archived: archiveStatus });
  };

  const handleUpdateLog = async (habit: Habit, newValue: number, note?: string) => {
    if (!user) return false;
    return await updateHabitLog(user.uid, habit, selectedDateStr, newValue, habit.targetValue, note);
  };

  const handleSeedDefaults = async () => {
    if (!user) return;
    await seedDefaultHabits(user.uid);
  };

  // Filtered Habits Calculation
  const activeHabitsList = useMemo(() => {
    return habits.filter((h) => (showArchived ? h.archived : !h.archived));
  }, [habits, showArchived]);

  const filteredHabits = useMemo(() => {
    return activeHabitsList.filter((h) => {
      // Category filter
      if (categoryFilter !== 'all' && h.category !== categoryFilter) return false;

      // Time of day filter
      if (timeOfDayFilter !== 'all' && h.timeOfDay !== timeOfDayFilter) return false;

      // Search query filter
      if (searchQuery.trim() && !h.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;

      // Status filter
      const log = logsForDate[h.id];
      const isCompleted = log?.completed || false;
      if (statusFilter === 'completed' && !isCompleted) return false;
      if (statusFilter === 'pending' && isCompleted) return false;

      return true;
    });
  }, [activeHabitsList, categoryFilter, timeOfDayFilter, searchQuery, statusFilter, logsForDate]);

  // Completion Stats for Selected Date
  const totalActiveHabitsCount = activeHabitsList.length;
  const completedHabitsForDateCount = useMemo(() => {
    return activeHabitsList.filter((h) => logsForDate[h.id]?.completed).length;
  }, [activeHabitsList, logsForDate]);

  const completionRateForDate = totalActiveHabitsCount > 0
    ? (completedHabitsForDateCount / totalActiveHabitsCount) * 100
    : 0;

  return (
    <div className="min-h-screen bg-[#F8F5F2] text-[#4A4A40] font-sans flex flex-col">
      
      {/* Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenAddModal={() => {
          setEditingHabit(null);
          setIsAddModalOpen(true);
        }}
        user={user}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        canInstallPwa={!!deferredPrompt}
        onInstallPwa={handleInstallPwa}
        isOnline={isOnline}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* PWA Banner if available */}
        <PwaInstallBanner
          canInstall={!!deferredPrompt}
          onInstall={handleInstallPwa}
        />

        {/* Tab 1: Daily View */}
        {currentTab === 'daily' && (
          <div>
            {/* Date Navigator Header */}
            <DateHeader
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              completionRateForDate={completionRateForDate}
              totalHabitsCount={totalActiveHabitsCount}
              completedHabitsCount={completedHabitsForDateCount}
            />

            {/* Filter Controls Toolbar */}
            <div className="bg-white border border-[#E0DBCF] rounded-2xl p-4 mb-6 space-y-3 shadow-sm">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                
                {/* Search input */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8C8C7A] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Buscar hábitos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#F8F5F2] border border-[#E0DBCF] rounded-full pl-10 pr-4 py-2 text-xs text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888]"
                  />
                </div>

                {/* Status Toggle Buttons */}
                <div className="flex items-center space-x-1 bg-[#F8F5F2] p-1 rounded-full border border-[#E0DBCF]">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      statusFilter === 'all'
                        ? 'bg-[#8BA888] text-white shadow-sm'
                        : 'text-[#8C8C7A] hover:text-[#5A5A40]'
                    }`}
                  >
                    Todos ({totalActiveHabitsCount})
                  </button>
                  <button
                    onClick={() => setStatusFilter('pending')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      statusFilter === 'pending'
                        ? 'bg-[#8BA888] text-white shadow-sm'
                        : 'text-[#8C8C7A] hover:text-[#5A5A40]'
                    }`}
                  >
                    Pendientes ({totalActiveHabitsCount - completedHabitsForDateCount})
                  </button>
                  <button
                    onClick={() => setStatusFilter('completed')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      statusFilter === 'completed'
                        ? 'bg-[#8BA888] text-white shadow-sm'
                        : 'text-[#8C8C7A] hover:text-[#5A5A40]'
                    }`}
                  >
                    Completados ({completedHabitsForDateCount})
                  </button>
                </div>
              </div>

              {/* Category & Time Filters */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
                <span className="text-xs font-semibold text-[#8C8C7A] shrink-0 flex items-center mr-1">
                  <Filter className="w-3.5 h-3.5 mr-1" />
                  Categoría:
                </span>

                <button
                  onClick={() => setCategoryFilter('all')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                    categoryFilter === 'all'
                      ? 'bg-[#8BA888] text-white border-[#8BA888] shadow-sm'
                      : 'bg-white text-[#8C8C7A] border-[#E0DBCF] hover:text-[#5A5A40]'
                  }`}
                >
                  Todas
                </button>

                {Object.values(CATEGORIES).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                      categoryFilter === cat.id
                        ? 'bg-[#8BA888] text-white border-[#8BA888] shadow-sm'
                        : 'bg-white text-[#8C8C7A] border-[#E0DBCF] hover:text-[#5A5A40]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Habits Grid */}
            {filteredHabits.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredHabits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    log={logsForDate[habit.id]}
                    onUpdateLog={handleUpdateLog}
                    onEditHabit={(h) => {
                      setEditingHabit(h);
                      setIsAddModalOpen(true);
                    }}
                    onDeleteHabit={handleDeleteHabit}
                    onArchiveHabit={handleArchiveHabit}
                  />
                ))}
              </div>
            ) : (
              /* Empty state */
              <div className="bg-white border border-[#E0DBCF] rounded-2xl p-10 text-center max-w-lg mx-auto my-8 shadow-sm">
                <div className="w-16 h-16 bg-[#8BA888]/15 text-[#8BA888] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#8BA888]/30">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-serif font-bold text-[#5A5A40]">
                  {habits.length === 0 ? '¡Bienvenido a HabitPulse!' : 'No se encontraron hábitos'}
                </h3>
                <p className="text-xs text-[#8C8C7A] mt-1 mb-6">
                  {habits.length === 0
                    ? 'Comienza creando tu primer hábito o carga hábitos de muestra para probar la app en tiempo real.'
                    : 'Intenta ajustar los filtros o el término de búsqueda.'}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      setEditingHabit(null);
                      setIsAddModalOpen(true);
                    }}
                    className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-[#5A5A40] hover:bg-[#4A4A30] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Crear Nuevo Hábito</span>
                  </button>

                  {habits.length === 0 && (
                    <button
                      onClick={handleSeedDefaults}
                      className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-[#E9E4DB] hover:bg-[#E0DBCF] text-[#5A5A40] border border-[#E0DBCF] px-5 py-2.5 rounded-full text-xs font-bold"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Cargar Hábitos de Muestra</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Analytics & Stats */}
        {currentTab === 'stats' && (
          <StatsDashboard habits={habits} logsRange={logsRange} />
        )}

        {/* Tab 3: Manage Habits */}
        {currentTab === 'manage' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#5A5A40]">
                  Gestión de Hábitos
                </h2>
                <p className="text-xs text-[#8C8C7A] mt-0.5">
                  Edita, organiza o archiva tus hábitos creados.
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowArchived(!showArchived)}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                    showArchived
                      ? 'bg-[#D98C71]/15 text-[#D98C71] border-[#D98C71]/30'
                      : 'bg-white text-[#8C8C7A] border-[#E0DBCF] hover:text-[#5A5A40]'
                  }`}
                >
                  <Archive className="w-4 h-4" />
                  <span>{showArchived ? 'Viendo Archivados' : 'Ver Archivados'}</span>
                </button>

                <button
                  onClick={() => {
                    setEditingHabit(null);
                    setIsAddModalOpen(true);
                  }}
                  className="flex items-center space-x-2 bg-[#5A5A40] hover:bg-[#4A4A30] text-white px-4 py-2 rounded-full text-xs font-bold shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo Hábito</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeHabitsList.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  log={logsForDate[habit.id]}
                  onUpdateLog={handleUpdateLog}
                  onEditHabit={(h) => {
                    setEditingHabit(h);
                    setIsAddModalOpen(true);
                  }}
                  onDeleteHabit={handleDeleteHabit}
                  onArchiveHabit={handleArchiveHabit}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Add / Edit Habit Modal */}
      <AddEditHabitModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveHabit}
        editingHabit={editingHabit}
      />

      {/* Auth / Firebase Status Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        user={user}
      />
    </div>
  );
}
