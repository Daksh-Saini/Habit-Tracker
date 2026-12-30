import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { FlowerVariant, Habit, HabitIconName, LifeCategory } from '../../types';
import { CATEGORY_META } from '../../utils/calculations';
import { Modal } from '../common/Modal';

const PASTEL_PALETTES = [
  { label: 'Water Blue', accent: '#5282AC', tint: '#EFF5FA', wave: '#B5D3EC', flower: '#6EA1C9' },
  { label: 'Terracotta', accent: '#B9785C', tint: '#F8ECE5', wave: '#EAC7B6', flower: '#D98664' },
  { label: 'Lavender', accent: '#6D68A8', tint: '#DDDCEF', wave: '#B9B7DE', flower: '#7A76BF' },
  { label: 'Sage', accent: '#5B8065', tint: '#D3E1D6', wave: '#A9C4AF', flower: '#8EA894' },
  { label: 'Warm Sand', accent: '#9C7554', tint: '#F6F0E8', wave: '#DEC9B5', flower: '#C8925C' },
  { label: 'Blush Rose', accent: '#B56B7E', tint: '#F6E9ED', wave: '#E7C1CB', flower: '#C97A8F' },
  { label: 'Apricot', accent: '#B87E62', tint: '#F7E1D4', wave: '#EAC6B1', flower: '#E1987D' },
  { label: 'Dusty Mauve', accent: '#9E738D', tint: '#F2E7EE', wave: '#DFC5D6', flower: '#C186AE' },
];

const ICON_OPTIONS: HabitIconName[] = [
  'droplets', 'dumbbell', 'moon', 'wind', 'book', 'laptop', 'sparkles', 'piggy', 'phone', 'activity', 'pen', 'languages', 'sun', 'heart', 'leaf', 'coffee',
];

const FLOWER_OPTIONS: FlowerVariant[] = [
  'daisy', 'anemone', 'lavender', 'tulip', 'cosmos', 'poppy', 'marigold', 'bluebell',
];

interface HabitFormModalProps {
  open: boolean;
  onClose: () => void;
  editingHabit?: Habit | null;
}

export const HabitFormModal: React.FC<HabitFormModalProps> = ({
  open,
  onClose,
  editingHabit,
}) => {
  const addHabit = useMeadowStore((s) => s.addHabit);
  const updateHabit = useMeadowStore((s) => s.updateHabit);
  const deleteHabit = useMeadowStore((s) => s.deleteHabit);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<LifeCategory>('health');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [weeklyTarget, setWeeklyTarget] = useState(5);
  const [targetType, setTargetType] = useState<'check' | 'count' | 'duration'>('check');
  const [targetValue, setTargetValue] = useState(1);
  const [stepValue, setStepValue] = useState(1);
  const [unit, setUnit] = useState('');
  const [iconName, setIconName] = useState<HabitIconName>('leaf');
  const [flowerVariant, setFlowerVariant] = useState<FlowerVariant>('daisy');
  const [paletteIdx, setPaletteIdx] = useState(3);
  const [xpReward, setXpReward] = useState(15);

  useEffect(() => {
    if (!open) return;
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description);
      setCategory(editingHabit.category);
      setFrequency(editingHabit.frequency);
      setWeeklyTarget(editingHabit.weeklyTarget);
      setTargetType(editingHabit.targetType);
      setTargetValue(editingHabit.targetValue);
      setStepValue(editingHabit.stepValue);
      setUnit(editingHabit.unit);
      setIconName(editingHabit.iconName);
      setFlowerVariant(editingHabit.flowerVariant);
      setXpReward(editingHabit.xpReward);
      const found = PASTEL_PALETTES.findIndex((p) => p.accent === editingHabit.accentColor);
      setPaletteIdx(found >= 0 ? found : 3);
    } else {
      setName('');
      setDescription('');
      setCategory('personal_development');
      setFrequency('daily');
      setWeeklyTarget(5);
      setTargetType('check');
      setTargetValue(1);
      setStepValue(1);
      setUnit('');
      setIconName('leaf');
      setFlowerVariant('daisy');
      setPaletteIdx(3);
      setXpReward(15);
    }
  }, [open, editingHabit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const pal = PASTEL_PALETTES[paletteIdx];
    const payload = {
      name: name.trim(),
      description: description.trim(),
      category,
      frequency,
      weeklyTarget: frequency === 'daily' ? 7 : Math.max(1, weeklyTarget),
      targetType,
      targetValue: targetType === 'check' ? 1 : Math.max(1, Number(targetValue)),
      stepValue: targetType === 'check' ? 1 : Math.max(1, Number(stepValue)),
      unit: targetType === 'check' ? '' : unit.trim() || (targetType === 'duration' ? 'm' : 'times'),
      iconName,
      flowerVariant,
      accentColor: pal.accent,
      tintBg: pal.tint,
      waveColor: pal.wave,
      flowerColor: pal.flower,
      linkedKind: editingHabit?.linkedKind ?? null,
      xpReward,
    };

    if (editingHabit) {
      updateHabit(editingHabit.id, payload);
    } else {
      addHabit(payload);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingHabit ? 'Edit habit' : 'Plant a new habit'}
      subtitle="Every habit grows a living flower across your meadow."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Habit name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Evening stretch, Sketch for 15 min..."
            className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent-walnut)]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Short note / description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Why this matters to you..."
            className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent-walnut)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Life category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as LifeCategory)}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
            >
              {(Object.keys(CATEGORY_META) as LifeCategory[]).map((k) => (
                <option key={k} value={k}>
                  {CATEGORY_META[k].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Frequency
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as 'daily' | 'weekly')}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly target</option>
            </select>
          </div>
        </div>

        {frequency === 'weekly' && (
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Times per week
            </label>
            <input
              type="number"
              min={1}
              max={7}
              value={weeklyTarget}
              onChange={(e) => setWeeklyTarget(Number(e.target.value))}
              className="w-28 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2 text-sm tabular-nums"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Tracking type
            </label>
            <select
              value={targetType}
              onChange={(e) => {
                const v = e.target.value as 'check' | 'count' | 'duration';
                setTargetType(v);
                if (v === 'duration') {
                  setTargetValue(20);
                  setStepValue(5);
                  setUnit('m');
                } else if (v === 'count') {
                  setTargetValue(10);
                  setStepValue(1);
                  setUnit('pages');
                } else {
                  setTargetValue(1);
                  setStepValue(1);
                  setUnit('');
                }
              }}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2.5 text-sm"
            >
              <option value="check">Check-off</option>
              <option value="count">Count</option>
              <option value="duration">Duration</option>
            </select>
          </div>
          {targetType !== 'check' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Daily target
                </label>
                <input
                  type="number"
                  min={1}
                  value={targetValue}
                  onChange={(e) => setTargetValue(Number(e.target.value))}
                  className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Unit
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="pages, m, steps"
                  className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2.5 text-sm"
                />
              </div>
            </>
          )}
        </div>

        {/* Palette & Flower Picker */}
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
            Card tint & flower palette
          </label>
          <div className="flex flex-wrap gap-2">
            {PASTEL_PALETTES.map((p, idx) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPaletteIdx(idx)}
                className={`h-8 w-8 rounded-full border-2 transition-transform ${
                  paletteIdx === idx ? 'scale-110 border-[var(--text-primary)]' : 'border-transparent'
                }`}
                style={{ backgroundColor: p.wave }}
                title={p.label}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Flower blossom
            </label>
            <select
              value={flowerVariant}
              onChange={(e) => setFlowerVariant(e.target.value as FlowerVariant)}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm capitalize"
            >
              {FLOWER_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Icon
            </label>
            <select
              value={iconName}
              onChange={(e) => setIconName(e.target.value as HabitIconName)}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm capitalize"
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  {ic}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2.5 pt-3 border-t border-[var(--border-soft)]">
          {editingHabit ? (
            <button
              type="button"
              onClick={() => {
                deleteHabit(editingHabit.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-[#B24E4E] hover:bg-[#F9EAEA] transition-colors"
            >
              <Trash2 size={14} /> Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-6 py-2.5 text-sm font-medium shadow-sm transition-colors"
            >
              {editingHabit ? 'Save changes' : 'Plant habit'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
