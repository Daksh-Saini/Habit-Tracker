import React, { useEffect, useState } from 'react';
import { addMonths, format } from 'date-fns';
import { Trash2, X } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { Goal, GoalCategory, LifeCategory } from '../../types';
import { CATEGORY_META } from '../../utils/calculations';
import { toDateKey } from '../../utils/date';
import { Modal } from '../common/Modal';

const GOAL_COLORS = ['#8C87BF', '#639C89', '#6C849A', '#7EA079', '#C88267', '#C48394', '#B89C63'];

interface GoalFormModalProps {
  open: boolean;
  onClose: () => void;
  editingGoal?: Goal | null;
}

export const GoalFormModal: React.FC<GoalFormModalProps> = ({
  open,
  onClose,
  editingGoal,
}) => {
  const addGoal = useMeadowStore((s) => s.addGoal);
  const updateGoal = useMeadowStore((s) => s.updateGoal);
  const deleteGoal = useMeadowStore((s) => s.deleteGoal);
  const deleteMilestone = useMeadowStore((s) => s.deleteMilestone);
  const liveEditingGoal = useMeadowStore((s) =>
    editingGoal ? s.goals.find((g) => g.id === editingGoal.id) ?? editingGoal : null
  );

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('personal');
  const [lifeCategory, setLifeCategory] = useState<LifeCategory>('personal_development');
  const [targetDate, setTargetDate] = useState(format(addMonths(new Date(), 4), 'yyyy-MM-dd'));
  const [progressMode, setProgressMode] = useState<'counter' | 'milestones'>('counter');
  const [targetValue, setTargetValue] = useState(10);
  const [currentValue, setCurrentValue] = useState(0);
  const [unit, setUnit] = useState('sessions');
  const [unitPrefix, setUnitPrefix] = useState('');
  const [color, setColor] = useState('#639C89');

  useEffect(() => {
    if (!open) return;
    if (editingGoal) {
      setTitle(editingGoal.title);
      setSubtitle(editingGoal.subtitle || '');
      setDescription(editingGoal.description);
      setCategory(editingGoal.category);
      setLifeCategory(editingGoal.lifeCategory);
      setTargetDate(editingGoal.targetDate);
      setProgressMode(editingGoal.progressMode === 'milestones' ? 'milestones' : 'counter');
      setTargetValue(editingGoal.targetValue);
      setCurrentValue(editingGoal.currentValue);
      setUnit(editingGoal.unit);
      setUnitPrefix(editingGoal.unitPrefix || '');
      setColor(editingGoal.color);
    } else {
      setTitle('');
      setSubtitle('');
      setDescription('');
      setCategory('personal');
      setLifeCategory('personal_development');
      setTargetDate(format(addMonths(new Date(), 4), 'yyyy-MM-dd'));
      setProgressMode('counter');
      setTargetValue(10);
      setCurrentValue(0);
      setUnit('sessions');
      setUnitPrefix('');
      setColor('#639C89');
    }
  }, [open, editingGoal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() ? subtitle.trim() : undefined,
      description: description.trim(),
      category,
      lifeCategory,
      startDate: editingGoal?.startDate || toDateKey(),
      targetDate,
      progressMode: editingGoal?.progressMode === 'auto_habit' || editingGoal?.progressMode === 'auto_books'
        ? editingGoal.progressMode
        : progressMode,
      linkedHabitId: editingGoal?.linkedHabitId,
      currentValue: Number(currentValue),
      targetValue: Math.max(1, Number(targetValue)),
      unit: unit.trim(),
      unitPrefix: unitPrefix.trim() || undefined,
      color,
      iconName: editingGoal?.iconName || ('target' as const),
      milestones: editingGoal?.milestones || [],
      status: editingGoal?.status || ('active' as const),
    };
    if (editingGoal) updateGoal(editingGoal.id, payload);
    else addGoal(payload);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editingGoal ? 'Edit goal' : 'Set a new goal'}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Goal title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Finish my ceramic course"
            className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
            Personal motto / quote (optional)
          </label>
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="“One calm step at a time.”"
            className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-2.5 text-sm italic"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Goal type</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GoalCategory)}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm capitalize"
            >
              {(['personal', 'academic', 'career', 'health', 'financial', 'learning'] as GoalCategory[]).map((c) => (
                <option key={c} value={c}>
                  {c} Goals
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Life balance area</label>
            <select
              value={lifeCategory}
              onChange={(e) => setLifeCategory(e.target.value as LifeCategory)}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
            >
              {(Object.keys(CATEGORY_META) as LifeCategory[]).map((k) => (
                <option key={k} value={k}>
                  {CATEGORY_META[k].label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Target date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Progress style</label>
            <select
              value={progressMode}
              onChange={(e) => setProgressMode(e.target.value as 'counter' | 'milestones')}
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3.5 py-2.5 text-sm"
            >
              <option value="counter">Numeric target</option>
              <option value="milestones">Milestone checklist</option>
            </select>
          </div>
        </div>

        {progressMode === 'counter' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Current</label>
              <input
                type="number"
                min={0}
                step="any"
                value={currentValue}
                onChange={(e) => setCurrentValue(Number(e.target.value))}
                className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Target</label>
              <input
                type="number"
                min={1}
                step="any"
                value={targetValue}
                onChange={(e) => setTargetValue(Number(e.target.value))}
                className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Prefix</label>
              <input
                value={unitPrefix}
                onChange={(e) => setUnitPrefix(e.target.value)}
                placeholder="$"
                className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Unit</label>
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="books, hours..."
                className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {liveEditingGoal && liveEditingGoal.progressMode === 'milestones' && liveEditingGoal.milestones.length > 0 && (
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Manage milestones
            </label>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {liveEditingGoal.milestones.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-card-alt)] px-3 py-1.5 text-xs"
                >
                  <span className={m.completed ? 'line-through text-[var(--text-muted)]' : ''}>
                    {m.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteMilestone(liveEditingGoal.id, m.id)}
                    aria-label={`Remove milestone ${m.title}`}
                    className="text-[var(--text-muted)] hover:text-[#B24E4E]"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">Accent color</label>
          <div className="flex gap-2">
            {GOAL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full border-2 ${
                  color === c ? 'border-[var(--text-primary)] scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[var(--border-soft)]">
          {editingGoal ? (
            <button
              type="button"
              onClick={() => {
                deleteGoal(editingGoal.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-sm text-[#B24E4E] hover:underline"
            >
              <Trash2 size={14} /> Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-6 py-2 text-sm font-medium"
            >
              {editingGoal ? 'Save goal' : 'Create goal'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
