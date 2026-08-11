import React from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, RotateCcw } from 'lucide-react';
import { formatDate } from '../services/habitService';

interface DateHeaderProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  completionRateForDate: number; // 0 to 100
  totalHabitsCount: number;
  completedHabitsCount: number;
}

export const DateHeader: React.FC<DateHeaderProps> = ({
  selectedDate,
  onSelectDate,
  completionRateForDate,
  totalHabitsCount,
  completedHabitsCount,
}) => {
  const isToday = formatDate(selectedDate) === formatDate(new Date());

  // Generate week days strip around selected date
  const weekDays = React.useMemo(() => {
    const days = [];
    const current = new Date(selectedDate);
    // get Monday of the week
    const dayOfWeek = current.getDay();
    const distanceToMonday = (dayOfWeek + 6) % 7;
    const monday = new Date(current);
    monday.setDate(current.getDate() - distanceToMonday);

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push(d);
    }
    return days;
  }, [selectedDate]);

  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    onSelectDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    onSelectDate(next);
  };

  const handleGoToday = () => {
    onSelectDate(new Date());
  };

  // Format header date (e.g., "Lunes, 10 de Agosto")
  const dateFormatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(selectedDate);

  return (
    <div className="bg-white border border-[#E0DBCF] rounded-2xl p-4 sm:p-5 shadow-sm mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left: Date Navigation */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 bg-[#F8F5F2] p-1 rounded-full border border-[#E0DBCF]">
            <button
              onClick={handlePrevDay}
              className="p-1.5 text-[#5A5A40] hover:bg-[#E9E4DB] rounded-full transition-all"
              title="Día anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNextDay}
              className="p-1.5 text-[#5A5A40] hover:bg-[#E9E4DB] rounded-full transition-all"
              title="Día siguiente"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[#5A5A40] capitalize">
                {dateFormatted}
              </h2>
              {isToday ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8BA888]/20 text-[#5A5A40] border border-[#8BA888]/30">
                  Hoy
                </span>
              ) : (
                <button
                  onClick={handleGoToday}
                  className="flex items-center space-x-1 text-xs text-[#8BA888] hover:text-[#5A5A40] font-semibold"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Volver a hoy</span>
                </button>
              )}
            </div>
            <p className="text-xs text-[#8C8C7A] mt-0.5 font-medium">
              {totalHabitsCount > 0
                ? `${completedHabitsCount} de ${totalHabitsCount} hábitos completados (${Math.round(completionRateForDate)}%)`
                : 'Añade hábitos para comenzar a medir tu progreso'}
            </p>
          </div>
        </div>

        {/* Center/Right: Daily Progress Bar */}
        <div className="flex items-center space-x-4 min-w-[200px]">
          <div className="flex-1">
            <div className="flex justify-between text-xs font-semibold text-[#5A5A40] mb-1.5">
              <span>Progreso diario</span>
              <span className="text-[#8BA888] font-bold">{Math.round(completionRateForDate)}%</span>
            </div>
            <div className="w-full bg-[#E9E4DB] rounded-full h-2.5 overflow-hidden p-0.5 border border-[#E0DBCF]">
              <div
                className="bg-[#8BA888] h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, completionRateForDate))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Week Calendar Strip */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mt-5 pt-4 border-t border-[#E0DBCF]">
        {weekDays.map((day) => {
          const isSelected = formatDate(day) === formatDate(selectedDate);
          const isCurrentToday = formatDate(day) === formatDate(new Date());
          const dayName = new Intl.DateTimeFormat('es-ES', { weekday: 'narrow' }).format(day);
          const dayNum = day.getDate();

          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDate(day)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl text-center transition-all ${
                isSelected
                  ? 'bg-[#8BA888] text-white shadow-sm font-bold'
                  : 'bg-[#F8F5F2] hover:bg-[#E9E4DB] text-[#5A5A40] border border-[#E0DBCF]'
              }`}
            >
              <span className="text-[10px] uppercase tracking-wider font-semibold opacity-80">
                {dayName}
              </span>
              <span className={`text-sm sm:text-base font-bold my-0.5 ${isCurrentToday && !isSelected ? 'text-[#8BA888]' : ''}`}>
                {dayNum}
              </span>
              {isCurrentToday && (
                <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-[#8BA888]'}`} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
