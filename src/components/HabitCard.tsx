import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Check, 
  Plus, 
  Minus, 
  Flame, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  Archive, 
  MessageSquare,
  Clock
} from 'lucide-react';
import { Habit, HabitLog, CATEGORIES } from '../types/habit';
import { CategoryIcon } from './CategoryIcon';

interface HabitCardProps {
  habit: Habit;
  log?: HabitLog;
  onUpdateLog: (habit: Habit, newValue: number, note?: string) => Promise<boolean>;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onArchiveHabit: (habitId: string, archiveStatus: boolean) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  log,
  onUpdateLog,
  onEditHabit,
  onDeleteHabit,
  onArchiveHabit,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState(log?.note || '');
  const [loading, setLoading] = useState(false);

  const currentValue = log?.value || 0;
  const isCompleted = log?.completed || false;
  const targetValue = habit.targetValue || 1;
  const isNumeric = targetValue > 1;

  const category = CATEGORIES[habit.category] || CATEGORIES.salud;

  // Trigger celebration confetti when habit becomes completed
  const handleTriggerConfetti = () => {
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.7 },
      colors: ['#6366f1', '#a855f7', '#ec4899', '#10b981']
    });
  };

  const handleIncrement = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const nextVal = Math.min(targetValue, currentValue + 1);
      const newlyCompleted = await onUpdateLog(habit, nextVal, noteText);
      if (newlyCompleted && !isCompleted) {
        handleTriggerConfetti();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDecrement = async () => {
    if (loading || currentValue <= 0) return;
    setLoading(true);
    try {
      const nextVal = Math.max(0, currentValue - 1);
      await onUpdateLog(habit, nextVal, noteText);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const nextVal = isCompleted ? 0 : targetValue;
      const newlyCompleted = await onUpdateLog(habit, nextVal, noteText);
      if (newlyCompleted && !isCompleted) {
        handleTriggerConfetti();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNote = async () => {
    await onUpdateLog(habit, currentValue, noteText);
    setShowNoteInput(false);
  };

  const timeOfDayLabels: Record<string, string> = {
    morning: 'Mañana',
    afternoon: 'Tarde',
    evening: 'Noche',
    anytime: 'Todo el día'
  };

  return (
    <div
      className={`group relative bg-white border rounded-2xl p-4 sm:p-5 transition-all duration-300 ${
        isCompleted
          ? 'border-[#8BA888]/40 bg-[#8BA888]/10 shadow-sm'
          : 'border-[#E0DBCF] hover:border-[#C4BEB2] shadow-sm hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        
        {/* Category Icon & Titles */}
        <div className="flex items-start space-x-3 flex-1 min-w-0">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner"
            style={{
              backgroundColor: `${habit.color}18`,
              color: habit.color,
              border: `1px solid ${habit.color}35`,
            }}
          >
            <CategoryIcon name={habit.icon} className="w-6 h-6" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <span
                className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border bg-[#E9E4DB] text-[#5A5A40] border-[#E0DBCF]"
              >
                {category.label}
              </span>

              <span className="flex items-center text-[10px] font-semibold text-[#8C8C7A] bg-[#F8F5F2] px-2 py-0.5 rounded-full border border-[#E0DBCF]">
                <Clock className="w-2.5 h-2.5 mr-1" />
                {timeOfDayLabels[habit.timeOfDay] || 'Todo el día'}
              </span>
            </div>

            <h3 className={`text-base sm:text-lg font-serif font-bold text-[#5A5A40] mt-1 truncate ${isCompleted ? 'line-through opacity-75' : ''}`}>
              {habit.name}
            </h3>

            {habit.description && (
              <p className="text-xs text-[#8C8C7A] mt-0.5 line-clamp-1">
                {habit.description}
              </p>
            )}
          </div>
        </div>

        {/* Streaks & Options Dropdown */}
        <div className="flex items-center space-x-2 shrink-0">
          {/* Flame streak badge */}
          <div
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-all ${
              habit.currentStreak > 0
                ? 'bg-[#D98C71]/15 text-[#D98C71] border-[#D98C71]/30 shadow-sm'
                : 'bg-[#F8F5F2] text-[#8C8C7A] border-[#E0DBCF]'
            }`}
            title={`Racha actual: ${habit.currentStreak} días | Mejor racha: ${habit.bestStreak} días`}
          >
            <Flame className={`w-4 h-4 ${habit.currentStreak > 0 ? 'text-[#D98C71] fill-[#D98C71]' : 'text-[#8C8C7A]'}`} />
            <span>{habit.currentStreak}d</span>
          </div>

          {/* Context Options Button */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 text-[#8C8C7A] hover:text-[#5A5A40] hover:bg-[#E9E4DB] rounded-full transition-all"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-40 bg-white border border-[#E0DBCF] rounded-xl shadow-lg py-1 z-30">
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onEditHabit(habit);
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-semibold text-[#5A5A40] hover:bg-[#F8F5F2]"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#8BA888]" />
                  <span>Editar hábito</span>
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    setShowNoteInput(!showNoteInput);
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-semibold text-[#5A5A40] hover:bg-[#F8F5F2]"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#D98C71]" />
                  <span>Añadir nota</span>
                </button>

                <button
                  onClick={() => {
                    setShowMenu(false);
                    onArchiveHabit(habit.id, !habit.archived);
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-semibold text-[#5A5A40] hover:bg-[#F8F5F2]"
                >
                  <Archive className="w-3.5 h-3.5 text-[#8C8C7A]" />
                  <span>{habit.archived ? 'Desarchivar' : 'Archivar'}</span>
                </button>

                <div className="my-1 border-t border-[#E0DBCF]" />

                <button
                  onClick={() => {
                    setShowMenu(false);
                    onDeleteHabit(habit.id);
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress & Completion Control Section */}
      <div className="mt-4 pt-3 border-t border-[#E0DBCF] flex items-center justify-between gap-3">
        
        {/* Left: Numeric target or note badge */}
        <div>
          {isNumeric ? (
            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold text-[#5A5A40]">
                {currentValue} / {targetValue} <span className="text-xs font-normal text-[#8C8C7A]">{habit.unit}</span>
              </span>
              <span className="text-[10px] text-[#5A5A40] bg-[#E9E4DB] px-2 py-0.5 rounded-full border border-[#E0DBCF]">
                {Math.round((currentValue / targetValue) * 100)}%
              </span>
            </div>
          ) : (
            <div className="text-xs font-medium text-[#8C8C7A]">
              {isCompleted ? (
                <span className="text-[#8BA888] font-bold flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5 inline mr-1 stroke-[3]" />
                  Completado hoy
                </span>
              ) : (
                'Pendiente de completar'
              )}
            </div>
          )}

          {log?.note && (
            <p className="text-[11px] text-[#D98C71] italic mt-1 line-clamp-1 font-medium">
              " {log.note} "
            </p>
          )}
        </div>

        {/* Right: Incremental or Toggle Buttons */}
        <div className="flex items-center space-x-2">
          {isNumeric ? (
            <div className="flex items-center space-x-1.5 bg-[#F8F5F2] p-1 rounded-full border border-[#E0DBCF]">
              <button
                onClick={handleDecrement}
                disabled={currentValue <= 0 || loading}
                className="p-1.5 text-[#5A5A40] hover:bg-[#E9E4DB] disabled:opacity-30 rounded-full transition-all"
              >
                <Minus className="w-4 h-4" />
              </button>

              <span className="px-2 text-xs font-bold text-[#5A5A40] min-w-[20px] text-center">
                {currentValue}
              </span>

              <button
                onClick={handleIncrement}
                disabled={loading}
                className="p-1.5 bg-[#5A5A40] hover:bg-[#4A4A30] text-white rounded-full transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleToggle}
              disabled={loading}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                isCompleted
                  ? 'bg-[#8BA888] text-white shadow-sm scale-105'
                  : 'bg-[#F8F5F2] hover:bg-[#E9E4DB] text-[#5A5A40] border border-[#E0DBCF]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                  isCompleted ? 'border-white bg-white text-[#8BA888]' : 'border-[#8C8C7A]'
                }`}
              >
                {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
              <span>{isCompleted ? 'Completado' : 'Marcar'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Note input popup drawer */}
      {showNoteInput && (
        <div className="mt-3 pt-3 border-t border-[#E0DBCF] flex items-center space-x-2">
          <input
            type="text"
            placeholder="Añadir una nota sobre tu hábito..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="flex-1 bg-[#F8F5F2] border border-[#E0DBCF] rounded-full px-3 py-1.5 text-xs text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888]"
          />
          <button
            onClick={handleSaveNote}
            className="bg-[#5A5A40] hover:bg-[#4A4A30] text-white px-3 py-1.5 rounded-full text-xs font-semibold"
          >
            Guardar
          </button>
        </div>
      )}
    </div>
  );
};
