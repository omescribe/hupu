import React, { useMemo } from 'react';
import { 
  Trophy, 
  Flame, 
  CheckCircle2, 
  Calendar, 
  TrendingUp, 
  BarChart2, 
  PieChart 
} from 'lucide-react';
import { Habit, HabitLog, CATEGORIES } from '../types/habit';
import { formatDate } from '../services/habitService';
import { CategoryIcon } from './CategoryIcon';

interface StatsDashboardProps {
  habits: Habit[];
  logsRange: HabitLog[];
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ habits, logsRange }) => {
  // Generate last 30 days date array for heatmap
  const last30Days = useMemo(() => {
    const dates: Date[] = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d);
    }
    return dates;
  }, []);

  // Map of logs by date string
  const logsByDate = useMemo(() => {
    const map: Record<string, HabitLog[]> = {};
    logsRange.forEach((log) => {
      if (!map[log.date]) map[log.date] = [];
      map[log.date].push(log);
    });
    return map;
  }, [logsRange]);

  // Overall statistics calculation
  const totalCompletedLogs = useMemo(() => {
    return logsRange.filter((l) => l.completed).length;
  }, [logsRange]);

  const activeHabits = useMemo(() => {
    return habits.filter((h) => !h.archived);
  }, [habits]);

  const maxStreak = useMemo(() => {
    if (!habits.length) return 0;
    return Math.max(...habits.map((h) => h.bestStreak || 0), 0);
  }, [habits]);

  const averageStreak = useMemo(() => {
    if (!activeHabits.length) return 0;
    const total = activeHabits.reduce((acc, h) => acc + (h.currentStreak || 0), 0);
    return Math.round((total / activeHabits.length) * 10) / 10;
  }, [activeHabits]);

  // Category breakdown
  const categoryStats = useMemo(() => {
    const stats: Record<string, { name: string; total: number; completed: number; color: string }> = {};

    activeHabits.forEach((h) => {
      const cat = CATEGORIES[h.category] || CATEGORIES.salud;
      if (!stats[h.category]) {
        stats[h.category] = { name: cat.label, total: 0, completed: 0, color: cat.color };
      }
      stats[h.category].total++;
    });

    logsRange.forEach((log) => {
      if (log.completed) {
        const habit = habits.find((h) => h.id === log.habitId);
        if (habit && stats[habit.category]) {
          stats[habit.category].completed++;
        }
      }
    });

    return Object.values(stats);
  }, [activeHabits, habits, logsRange]);

  return (
    <div className="space-y-6">
      
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Active Habits */}
        <div className="bg-white border border-[#E0DBCF] rounded-2xl p-4 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-[#8BA888]/15 text-[#8BA888] rounded-full border border-[#8BA888]/30">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C8C7A]">Hábitos Activos</p>
            <h4 className="text-xl font-serif font-extrabold text-[#5A5A40] mt-0.5">
              {activeHabits.length}
            </h4>
          </div>
        </div>

        {/* Max Best Streak */}
        <div className="bg-white border border-[#E0DBCF] rounded-2xl p-4 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-[#D98C71]/15 text-[#D98C71] rounded-full border border-[#D98C71]/30">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C8C7A]">Mejor Racha Record</p>
            <h4 className="text-xl font-serif font-extrabold text-[#5A5A40] mt-0.5">
              {maxStreak} <span className="text-xs font-normal text-[#D98C71]">días</span>
            </h4>
          </div>
        </div>

        {/* Average Streak */}
        <div className="bg-white border border-[#E0DBCF] rounded-2xl p-4 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-[#8BA888]/15 text-[#8BA888] rounded-full border border-[#8BA888]/30">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C8C7A]">Racha Promedio</p>
            <h4 className="text-xl font-serif font-extrabold text-[#5A5A40] mt-0.5">
              {averageStreak} <span className="text-xs font-normal text-[#8BA888]">días</span>
            </h4>
          </div>
        </div>

        {/* Total Completed Logs */}
        <div className="bg-white border border-[#E0DBCF] rounded-2xl p-4 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-[#5A5A40]/15 text-[#5A5A40] rounded-full border border-[#5A5A40]/30">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C8C7A]">Registros Completados</p>
            <h4 className="text-xl font-serif font-extrabold text-[#5A5A40] mt-0.5">
              {totalCompletedLogs} <span className="text-xs font-normal text-[#5A5A40]">veces</span>
            </h4>
          </div>
        </div>
      </div>

      {/* 30-Day Activity Heatmap Matrix */}
      <div className="bg-white border border-[#E0DBCF] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-[#8BA888]" />
            <h3 className="text-base font-serif font-bold text-[#5A5A40]">
              Matriz de Constancia (Últimos 30 días)
            </h3>
          </div>
          <span className="text-xs text-[#8C8C7A]">
            Sincronizado con Firestore
          </span>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 gap-2 pt-2">
          {last30Days.map((date) => {
            const dateStr = formatDate(date);
            const logsForDay = logsByDate[dateStr] || [];
            const completedForDay = logsForDay.filter((l) => l.completed).length;

            // Calculate color intensity for Natural Tones
            let bgClass = 'bg-[#F8F5F2] border-[#E0DBCF] text-[#8C8C7A]';
            if (completedForDay === 1) bgClass = 'bg-[#8BA888]/20 border-[#8BA888]/40 text-[#5A5A40]';
            else if (completedForDay === 2) bgClass = 'bg-[#8BA888]/50 border-[#8BA888]/70 text-[#5A5A40] font-bold';
            else if (completedForDay >= 3) bgClass = 'bg-[#8BA888] border-[#8BA888] text-white font-bold shadow-sm';

            const formattedDayNum = date.getDate();
            const formattedMonthName = new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(date);

            return (
              <div
                key={dateStr}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all text-center ${bgClass}`}
                title={`${dateStr}: ${completedForDay} hábitos completados`}
              >
                <span className="text-[10px] uppercase opacity-80 font-semibold">
                  {formattedMonthName}
                </span>
                <span className="text-xs font-bold my-0.5">
                  {formattedDayNum}
                </span>
                <span className="text-[9px] opacity-90 font-medium">
                  {completedForDay > 0 ? `✓ ${completedForDay}` : '-'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Habits Ranking & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Performing Habits */}
        <div className="bg-white border border-[#E0DBCF] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <BarChart2 className="w-5 h-5 text-[#D98C71]" />
            <h3 className="text-base font-serif font-bold text-[#5A5A40]">
              Ranking de Hábitos Destacados
            </h3>
          </div>

          <div className="space-y-3">
            {activeHabits.length === 0 ? (
              <p className="text-xs text-[#8C8C7A]">No hay hábitos creados aún.</p>
            ) : (
              activeHabits
                .slice()
                .sort((a, b) => (b.currentStreak || 0) - (a.currentStreak || 0))
                .slice(0, 5)
                .map((h, idx) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between p-3 bg-[#F8F5F2] border border-[#E0DBCF] rounded-xl"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-6 h-6 rounded-full bg-[#E9E4DB] text-[#5A5A40] text-xs font-bold flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <CategoryIcon name={h.icon} className="w-5 h-5" style={{ color: h.color }} />
                      <div>
                        <h5 className="text-xs font-bold text-[#5A5A40]">{h.name}</h5>
                        <p className="text-[10px] text-[#8C8C7A]">{h.unit} por día</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 text-xs font-bold text-[#D98C71] bg-[#D98C71]/15 px-2.5 py-1 rounded-full border border-[#D98C71]/30">
                      <Flame className="w-3.5 h-3.5 fill-[#D98C71]" />
                      <span>{h.currentStreak} días</span>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white border border-[#E0DBCF] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center space-x-2 mb-4">
            <PieChart className="w-5 h-5 text-[#8BA888]" />
            <h3 className="text-base font-serif font-bold text-[#5A5A40]">
              Distribución por Categorías
            </h3>
          </div>

          <div className="space-y-3">
            {categoryStats.length === 0 ? (
              <p className="text-xs text-[#8C8C7A]">No hay datos suficientes.</p>
            ) : (
              categoryStats.map((cat) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#5A5A40]">{cat.name}</span>
                    <span className="text-[#8C8C7A]">{cat.total} hábitos activos</span>
                  </div>
                  <div className="w-full bg-[#E9E4DB] h-2 rounded-full overflow-hidden border border-[#E0DBCF]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: cat.color,
                        width: `${Math.min(100, (cat.total / activeHabits.length) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
