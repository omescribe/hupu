export type HabitCategory = 'salud' | 'productividad' | 'fitness' | 'mente' | 'finanzas' | 'relaciones' | 'personal';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';

export type HabitFrequency = 'daily' | 'weekly' | 'custom';

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  targetDaysPerWeek: number; // 1-7
  timeOfDay: TimeOfDay;
  color: string; // Hex color or Tailwind class
  icon: string; // Lucide icon name
  targetValue: number; // e.g. 1 (boolean completion) or 8 (glasses of water)
  unit: string; // e.g. "veces", "vasos", "minutos", "páginas"
  archived: boolean;
  currentStreak: number;
  bestStreak: number;
  createdAt: string; // ISO string
}

export interface HabitLog {
  id: string; // habitId_date
  habitId: string;
  userId: string;
  date: string; // YYYY-MM-DD
  value: number; // Current progress value
  completed: boolean;
  completedAt?: string;
  note?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
}

export interface CategoryInfo {
  id: HabitCategory;
  label: string;
  iconName: string;
  color: string;
  badgeBg: string;
}

export const CATEGORIES: Record<HabitCategory, CategoryInfo> = {
  salud: { id: 'salud', label: 'Salud', iconName: 'HeartPulse', color: '#ec4899', badgeBg: 'bg-pink-500/10 text-pink-400 border-pink-500/20' },
  productividad: { id: 'productividad', label: 'Productividad', iconName: 'Briefcase', color: '#6366f1', badgeBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  fitness: { id: 'fitness', label: 'Fitness & Deporte', iconName: 'Dumbbell', color: '#10b981', badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  mente: { id: 'mente', label: 'Mente & Bienestar', iconName: 'Brain', color: '#8b5cf6', badgeBg: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  finanzas: { id: 'finanzas', label: 'Finanzas', iconName: 'Wallet', color: '#f59e0b', badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  relaciones: { id: 'relaciones', label: 'Relaciones', iconName: 'Users', color: '#f43f5e', badgeBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
  personal: { id: 'personal', label: 'Desarrollo Personal', iconName: 'Sparkles', color: '#06b6d4', badgeBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
};
