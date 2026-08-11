import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  Timestamp,
  getDocs
} from 'firebase/firestore';
import { firestore } from '../lib/firebase';
import { Habit, HabitLog, HabitCategory, TimeOfDay } from '../types/habit';

const HABITS_COLL = 'habits';
const LOGS_COLL = 'logs';

// Helper to format date string YYYY-MM-DD
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Subscribe to real-time habits list for a user
export function subscribeToHabits(userId: string, callback: (habits: Habit[]) => void) {
  const q = query(
    collection(firestore, HABITS_COLL),
    where('userId', '==', userId)
  );

  return onSnapshot(q, (snapshot) => {
    const habits: Habit[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        name: data.name || '',
        description: data.description || '',
        category: data.category || 'salud',
        frequency: data.frequency || 'daily',
        targetDaysPerWeek: data.targetDaysPerWeek || 7,
        timeOfDay: data.timeOfDay || 'anytime',
        color: data.color || '#6366f1',
        icon: data.icon || 'Sparkles',
        targetValue: data.targetValue || 1,
        unit: data.unit || 'veces',
        archived: data.archived || false,
        currentStreak: data.currentStreak || 0,
        bestStreak: data.bestStreak || 0,
        createdAt: data.createdAt || new Date().toISOString(),
      };
    });
    callback(habits);
  }, (err) => {
    console.error('Error listening to habits:', err);
  });
}

// Subscribe to real-time logs for a specific date
export function subscribeToLogsForDate(userId: string, dateStr: string, callback: (logs: Record<string, HabitLog>) => void) {
  const q = query(
    collection(firestore, LOGS_COLL),
    where('userId', '==', userId),
    where('date', '==', dateStr)
  );

  return onSnapshot(q, (snapshot) => {
    const logsMap: Record<string, HabitLog> = {};
    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      logsMap[data.habitId] = {
        id: doc.id,
        habitId: data.habitId,
        userId: data.userId,
        date: data.date,
        value: data.value || 0,
        completed: !!data.completed,
        completedAt: data.completedAt || '',
        note: data.note || '',
      };
    });
    callback(logsMap);
  }, (err) => {
    console.error('Error listening to date logs:', err);
  });
}

// Subscribe to real-time logs across a date range (for stats and heatmaps)
export function subscribeToLogsRange(userId: string, startDateStr: string, endDateStr: string, callback: (logs: HabitLog[]) => void) {
  const q = query(
    collection(firestore, LOGS_COLL),
    where('userId', '==', userId),
    where('date', '>=', startDateStr),
    where('date', '<=', endDateStr)
  );

  return onSnapshot(q, (snapshot) => {
    const logs: HabitLog[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        habitId: data.habitId,
        userId: data.userId,
        date: data.date,
        value: data.value || 0,
        completed: !!data.completed,
        completedAt: data.completedAt || '',
        note: data.note || '',
      };
    });
    callback(logs);
  }, (err) => {
    console.error('Error listening to range logs:', err);
  });
}

// Add a new habit
export async function createHabit(userId: string, habitData: Omit<Habit, 'id' | 'userId' | 'currentStreak' | 'bestStreak' | 'createdAt'>): Promise<string> {
  const habitRef = doc(collection(firestore, HABITS_COLL));
  const newHabit: Habit = {
    ...habitData,
    id: habitRef.id,
    userId,
    currentStreak: 0,
    bestStreak: 0,
    createdAt: new Date().toISOString(),
  };

  await setDoc(habitRef, newHabit);
  return habitRef.id;
}

// Update existing habit
export async function updateHabit(habitId: string, updates: Partial<Habit>): Promise<void> {
  const habitRef = doc(firestore, HABITS_COLL, habitId);
  await updateDoc(habitRef, updates);
}

// Delete habit and associated logs
export async function deleteHabit(habitId: string, userId: string): Promise<void> {
  const habitRef = doc(firestore, HABITS_COLL, habitId);
  await deleteDoc(habitRef);

  // Fetch and delete associated logs
  const q = query(
    collection(firestore, LOGS_COLL),
    where('userId', '==', userId),
    where('habitId', '==', habitId)
  );
  const snap = await getDocs(q);
  const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
}

// Toggle habit completion or increment value for a given date
export async function updateHabitLog(
  userId: string,
  habit: Habit,
  dateStr: string,
  newValue: number,
  targetValue: number,
  note?: string
): Promise<boolean> {
  const logId = `${habit.id}_${dateStr}`;
  const logRef = doc(firestore, LOGS_COLL, logId);

  const isCompleted = newValue >= targetValue;

  await setDoc(logRef, {
    id: logId,
    habitId: habit.id,
    userId,
    date: dateStr,
    value: newValue,
    completed: isCompleted,
    completedAt: isCompleted ? new Date().toISOString() : null,
    ...(note !== undefined ? { note } : {})
  }, { merge: true });

  // Recalculate streak if completing today or recently
  await recalculateStreak(habit.id, userId);

  return isCompleted;
}

// Recalculate streaks for a habit based on log history
export async function recalculateStreak(habitId: string, userId: string): Promise<void> {
  const q = query(
    collection(firestore, LOGS_COLL),
    where('userId', '==', userId),
    where('habitId', '==', habitId),
    where('completed', '==', true)
  );

  const snap = await getDocs(q);
  const completedDates = new Set<string>();
  snap.docs.forEach((doc) => {
    const data = doc.data();
    if (data.date) completedDates.add(data.date);
  });

  const today = new Date();
  let currentStreak = 0;
  let checkDate = new Date(today);

  // If not completed today, check yesterday to keep streak active
  const todayStr = formatDate(checkDate);
  if (!completedDates.has(todayStr)) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (completedDates.has(formatDate(checkDate))) {
    currentStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Update habit's currentStreak and bestStreak
  const habitRef = doc(firestore, HABITS_COLL, habitId);
  const habitSnap = await getDocs(query(collection(firestore, HABITS_COLL), where('userId', '==', userId)));
  const habitDoc = habitSnap.docs.find(d => d.id === habitId);
  
  const currentBest = habitDoc?.data()?.bestStreak || 0;
  const newBest = Math.max(currentBest, currentStreak);

  await updateDoc(habitRef, {
    currentStreak,
    bestStreak: newBest
  });
}

// Seed default starter habits if new user has 0 habits
export async function seedDefaultHabits(userId: string): Promise<void> {
  const existingQ = query(
    collection(firestore, HABITS_COLL),
    where('userId', '==', userId)
  );
  const snap = await getDocs(existingQ);
  if (!snap.empty) return; // Already has habits

  const defaultHabits: Omit<Habit, 'id' | 'userId' | 'currentStreak' | 'bestStreak' | 'createdAt'>[] = [
    {
      name: 'Beber 2 Litros de Agua',
      description: 'Mantente hidratado durante todo el día',
      category: 'salud',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      timeOfDay: 'anytime',
      color: '#06b6d4',
      icon: 'Droplets',
      targetValue: 8,
      unit: 'vasos',
      archived: false,
    },
    {
      name: 'Meditar 10 Minutos',
      description: 'Atención plena y relajación matutina',
      category: 'mente',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      timeOfDay: 'morning',
      color: '#8b5cf6',
      icon: 'Brain',
      targetValue: 1,
      unit: 'sesión',
      archived: false,
    },
    {
      name: 'Leer 20 Páginas',
      description: 'Aprender algo nuevo cada día',
      category: 'personal',
      frequency: 'daily',
      targetDaysPerWeek: 5,
      timeOfDay: 'evening',
      color: '#6366f1',
      icon: 'BookOpen',
      targetValue: 20,
      unit: 'páginas',
      archived: false,
    },
    {
      name: 'Ejercicio o Caminata',
      description: 'Mover el cuerpo al menos 30 minutos',
      category: 'fitness',
      frequency: 'daily',
      targetDaysPerWeek: 5,
      timeOfDay: 'afternoon',
      color: '#10b981',
      icon: 'Dumbbell',
      targetValue: 30,
      unit: 'minutos',
      archived: false,
    }
  ];

  for (const h of defaultHabits) {
    await createHabit(userId, h);
  }
}
