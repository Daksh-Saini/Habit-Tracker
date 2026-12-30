import React from 'react';
import { Plus, Sprout } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { Habit } from '../../types';
import { computeHabitStreak } from '../../utils/calculations';
import { toDateKey } from '../../utils/date';
import { MiniFlowerBadge } from '../common/BotanicalFlower';
import { HabitCardTile } from './HabitCardTile';

interface HabitsWidgetProps {
  onAddHabit: () => void;
  onEditHabit: (habit: Habit) => void;
}

export const HabitsWidget: React.FC<HabitsWidgetProps> = ({
  onAddHabit,
  onEditHabit,
}) => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const toggleHabitComplete = useMeadowStore((s) => s.toggleHabitComplete);
  const incrementHabitProgress = useMeadowStore((s) => s.incrementHabitProgress);
  const deleteHabit = useMeadowStore((s) => s.deleteHabit);

  const todayKey = toDateKey();
  const doneCount = habits.filter((h) => habitLogs[todayKey]?.[h.id]?.completed).length;

  return (
    <section className="meadow-card p-5 sm:p-6 flex flex-col">
      {/* Header with horizontal flower stem tracker */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-[32px] leading-none text-[var(--text-primary)]">
            Habits
          </h2>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)] tabular-nums">
            {doneCount} of {habits.length} done
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Horizontal stem timeline */}
          {habits.length > 0 && (
            <div className="hidden sm:flex items-center gap-0 relative py-1" aria-label="Habit bloom timeline">
              <div className="absolute left-1 right-1 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#D8D0C3]" />
              {habits.map((h) => {
                const done = !!habitLogs[todayKey]?.[h.id]?.completed;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHabitComplete(h.id, todayKey)}
                    title={`${h.name}: ${done ? 'Done' : 'Pending'}`}
                    className="relative z-10 w-5 h-5 flex items-center justify-center hover:scale-125 transition-transform"
                  >
                    <MiniFlowerBadge color={h.flowerColor} bloomed={done} size={16} />
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onAddHabit}
            title="Add new habit"
            aria-label="Add new habit"
            className="h-9 w-9 rounded-full border border-[var(--border-medium)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-muted)] flex items-center justify-center transition-colors"
          >
            <Plus size={17} />
          </button>
        </div>
      </div>

      {/* 4-column Pastel Habit Grid */}
      {habits.length === 0 ? (
        <button
          type="button"
          onClick={onAddHabit}
          className="flex-1 min-h-[196px] rounded-[22px] border border-dashed border-[var(--border-medium)] bg-[var(--bg-card-alt)]/70 hover:bg-[var(--bg-card-muted)] p-6 flex flex-col items-center justify-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <Sprout size={26} strokeWidth={1.6} />
          <span className="font-display text-2xl text-[var(--text-primary)]">
            Plant your first habit
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            Each habit grows a living flower across your meadow.
          </span>
        </button>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {habits.map((h) => (
            <HabitCardTile
              key={h.id}
              habit={h}
              entry={habitLogs[todayKey]?.[h.id]}
              streak={computeHabitStreak(h.id, habitLogs)}
              onToggle={() => toggleHabitComplete(h.id, todayKey)}
              onIncrement={() => incrementHabitProgress(h.id, h.stepValue, todayKey)}
              onEdit={() => onEditHabit(h)}
              onDelete={() => deleteHabit(h.id)}
            />
          ))}

          {/* "Plant another" tile matching video */}
          <button
            type="button"
            onClick={onAddHabit}
            className={`rounded-[22px] border border-dashed border-[var(--border-medium)] bg-[var(--bg-card-alt)]/70 hover:bg-[var(--bg-card-muted)] min-h-[112px] flex flex-col items-center justify-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors ${
              habits.length % 4 === 2 ? 'sm:col-span-2' : ''
            }`}
          >
            <Sprout size={20} strokeWidth={1.7} />
            <span className="text-[13px] font-medium">Plant another</span>
          </button>
        </div>
      )}
    </section>
  );
};
