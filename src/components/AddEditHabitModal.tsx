import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { Habit, HabitCategory, TimeOfDay, CATEGORIES } from '../types/habit';
import { AVAILABLE_ICONS, CategoryIcon } from './CategoryIcon';

interface AddEditHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habitData: Omit<Habit, 'id' | 'userId' | 'currentStreak' | 'bestStreak' | 'createdAt'>) => Promise<void>;
  editingHabit?: Habit | null;
}

const COLOR_PRESETS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#f43f5e', // Rose
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
];

export const AddEditHabitModal: React.FC<AddEditHabitModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingHabit,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('salud');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('anytime');
  const [color, setColor] = useState('#6366f1');
  const [icon, setIcon] = useState('Sparkles');
  const [targetType, setTargetType] = useState<'boolean' | 'numeric'>('boolean');
  const [targetValue, setTargetValue] = useState(1);
  const [unit, setUnit] = useState('veces');
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState(7);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description || '');
      setCategory(editingHabit.category);
      setTimeOfDay(editingHabit.timeOfDay);
      setColor(editingHabit.color);
      setIcon(editingHabit.icon);
      setTargetType(editingHabit.targetValue > 1 ? 'numeric' : 'boolean');
      setTargetValue(editingHabit.targetValue);
      setUnit(editingHabit.unit);
      setTargetDaysPerWeek(editingHabit.targetDaysPerWeek);
    } else {
      // Reset defaults
      setName('');
      setDescription('');
      setCategory('salud');
      setTimeOfDay('anytime');
      setColor('#6366f1');
      setIcon('Sparkles');
      setTargetType('boolean');
      setTargetValue(1);
      setUnit('veces');
      setTargetDaysPerWeek(7);
    }
  }, [editingHabit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        category,
        frequency: 'daily',
        targetDaysPerWeek,
        timeOfDay,
        color,
        icon,
        targetValue: targetType === 'boolean' ? 1 : Math.max(1, targetValue),
        unit: targetType === 'boolean' ? 'veces' : unit.trim() || 'veces',
        archived: editingHabit ? editingHabit.archived : false,
      });
      onClose();
    } catch (err) {
      console.error('Error saving habit:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#F8F5F2] border border-[#E0DBCF] rounded-2xl shadow-xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E0DBCF] bg-white">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-[#8BA888]/15 text-[#8BA888] rounded-full border border-[#8BA888]/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#5A5A40]">
              {editingHabit ? 'Editar Hábito' : 'Crear Nuevo Hábito'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8C8C7A] hover:text-[#5A5A40] hover:bg-[#E9E4DB] rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* Name & Description */}
          <div>
            <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
              Nombre del hábito *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Meditar 10 min, Beber 2L de Agua..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-[#E0DBCF] rounded-xl px-3.5 py-2.5 text-sm text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
              Descripción o motivación (Opcional)
            </label>
            <input
              type="text"
              placeholder="Por qué este hábito es importante para ti..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white border border-[#E0DBCF] rounded-xl px-3.5 py-2 text-sm text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888] transition-all"
            />
          </div>

          {/* Category & Time of day */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HabitCategory)}
                className="w-full bg-white border border-[#E0DBCF] rounded-xl px-3 py-2 text-sm text-[#5A5A40] focus:outline-none focus:border-[#8BA888]"
              >
                {Object.values(CATEGORIES).map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                Momento del día
              </label>
              <select
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
                className="w-full bg-white border border-[#E0DBCF] rounded-xl px-3 py-2 text-sm text-[#5A5A40] focus:outline-none focus:border-[#8BA888]"
              >
                <option value="morning">Por la mañana</option>
                <option value="afternoon">Por la tarde</option>
                <option value="evening">Por la noche</option>
                <option value="anytime">En cualquier momento</option>
              </select>
            </div>
          </div>

          {/* Target Type */}
          <div>
            <label className="block text-xs font-semibold text-[#5A5A40] mb-1.5">
              Tipo de Meta
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTargetType('boolean')}
                className={`py-2 px-3 rounded-full text-xs font-bold border transition-all ${
                  targetType === 'boolean'
                    ? 'bg-[#8BA888] border-[#8BA888] text-white shadow-sm'
                    : 'bg-white border-[#E0DBCF] text-[#5A5A40] hover:bg-[#E9E4DB]'
                }`}
              >
                Simple (Si / No)
              </button>
              <button
                type="button"
                onClick={() => setTargetType('numeric')}
                className={`py-2 px-3 rounded-full text-xs font-bold border transition-all ${
                  targetType === 'numeric'
                    ? 'bg-[#8BA888] border-[#8BA888] text-white shadow-sm'
                    : 'bg-white border-[#E0DBCF] text-[#5A5A40] hover:bg-[#E9E4DB]'
                }`}
              >
                Numérica (Meta cuantitativa)
              </button>
            </div>
          </div>

          {/* Numeric target parameters */}
          {targetType === 'numeric' && (
            <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-[#E0DBCF]">
              <div>
                <label className="block text-[11px] font-semibold text-[#8C8C7A] mb-1">
                  Meta diaria
                </label>
                <input
                  type="number"
                  min="1"
                  value={targetValue}
                  onChange={(e) => setTargetValue(Number(e.target.value))}
                  className="w-full bg-[#F8F5F2] border border-[#E0DBCF] rounded-lg px-3 py-1.5 text-sm text-[#5A5A40] focus:outline-none focus:border-[#8BA888]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#8C8C7A] mb-1">
                  Unidad (Ej. vasos, min, pág)
                </label>
                <input
                  type="text"
                  placeholder="vasos, min..."
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-[#F8F5F2] border border-[#E0DBCF] rounded-lg px-3 py-1.5 text-sm text-[#5A5A40] focus:outline-none focus:border-[#8BA888]"
                />
              </div>
            </div>
          )}

          {/* Color & Icon Picker */}
          <div>
            <label className="block text-xs font-semibold text-[#5A5A40] mb-1.5">
              Color Distintivo
            </label>
            <div className="flex items-center space-x-2">
              {COLOR_PRESETS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-all ${
                    color === c ? 'scale-125 ring-2 ring-[#5A5A40] ring-offset-2 ring-offset-[#F8F5F2]' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A5A40] mb-1.5">
              Icono Representativo
            </label>
            <div className="grid grid-cols-10 gap-1.5 max-h-32 overflow-y-auto p-2 bg-white border border-[#E0DBCF] rounded-xl">
              {AVAILABLE_ICONS.map((iconName) => (
                <button
                  type="button"
                  key={iconName}
                  onClick={() => setIcon(iconName)}
                  className={`p-2 rounded-lg flex items-center justify-center transition-all ${
                    icon === iconName
                      ? 'bg-[#8BA888] text-white shadow'
                      : 'text-[#8C8C7A] hover:text-[#5A5A40] hover:bg-[#F8F5F2]'
                  }`}
                >
                  <CategoryIcon name={iconName} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-3 border-t border-[#E0DBCF] flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#8C8C7A] hover:text-[#5A5A40] rounded-full transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="px-5 py-2.5 bg-[#5A5A40] hover:bg-[#4A4A30] text-white text-xs font-bold rounded-full shadow-sm transition-all disabled:opacity-50"
            >
              {loading ? 'Guardando...' : editingHabit ? 'Actualizar Hábito' : 'Guardar Hábito'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
