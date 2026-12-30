import React, { useMemo, useState } from 'react';
import { addDays, format, subDays } from 'date-fns';
import { Check, Flame, History, Pencil, Plus, Search, Trash2, Trophy } from 'lucide-react';
import { BotanicalFlower } from '../components/common/BotanicalFlower';
import { HabitIcon } from '../components/common/HabitIcon';
import { Modal } from '../components/common/Modal';
import { ProgressRing } from '../components/common/ProgressRing';
import { HabitCardTile } from '../components/dashboard/HabitCardTile';
import { useMeadowStore } from '../store/useMeadowStore';
import type { Habit, LifeCategory } from '../types';
import {
  CATEGORY_META,
  computeGlobalStreak,
  computeHabitBestStreak,
  computeHabitStreak,
} from '../utils/calculations';
import { toDateKey } from '../utils/date';

interface HabitsPageProps {
  onAddHabit: () => void;
  onEditHabit: (habit: Habit) => void;
}

export const HabitsPage: React.FC<HabitsPageProps> = ({
  onAddHabit,
  onEditHabit,
}) => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const toggleHabitComplete = useMeadowStore((s) => s.toggleHabitComplete);
  const incrementHabitProgress = useMeadowStore((s) => s.incrementHabitProgress);
  const deleteHabit = useMeadowStore((s) => s.deleteHabit);

  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [catFilter, setCatFilter] = useState<'all' | LifeCategory>('all');
  const [query, setQuery] = useState('');
  const [historyHabit, setHistoryHabit] = useState<Habit | null>(null);

  const todayKey = toDateKey();
  const completedCount = habits.filter((h) => habitLogs[todayKey]?.[h.id]?.completed).length;
  const pct = habits.length === 0 ? 0 : Math.round((completedCount / habits.length) * 100);
  const streak = useMemo(() => computeGlobalStreak(habits, habitLogs), [habits, habitLogs]);

  const filtered = habits.filter((h) => {
    const done = !!habitLogs[todayKey]?.[h.id]?.completed;
    if (statusFilter === 'completed' && !done) return false;
    if (statusFilter === 'pending' && done) return false;
    if (catFilter !== 'all' && h.category !== catFilter) return false;
    if (query.trim() && !`${h.name} ${h.description}`.toLowerCase().includes(query.toLowerCase())) {
      return false;
    }
    return true;
  });

  // 70-day history grid for selected habit modal
  const historyDays = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 70 }, (_, i) => {
      const d = subDays(today, 69 - i);
      return { key: toDateKey(d), label: format(d, 'd MMM') };
    });
  }, []);

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
            Daily Rituals
          </p>
          <h1 className="font-display text-[44px] sm:text-[52px] leading-none text-[var(--text-primary)] mt-1">
            My Habits
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] tabular-nums">
            {completedCount} of {habits.length} completed today ({pct}%)
          </p>
        </div>
        <button
          type="button"
          onClick={onAddHabit}
          className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus size={16} />
          <span>Plant habit</span>
        </button>
      </div>

      {/* Summary Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="meadow-card p-4 flex items-center gap-3.5">
          <ProgressRing value={pct} size={48} strokeWidth={4} color="#6F9A76">
            <span className="text-xs font-semibold tabular-nums">{pct}%</span>
          </ProgressRing>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Today&apos;s bloom</div>
            <div className="font-display text-2xl leading-none mt-0.5 tabular-nums">
              {completedCount}/{habits.length}
            </div>
          </div>
        </div>
        <div className="meadow-card p-4 flex items-center gap-3.5">
          <span className="h-11 w-11 rounded-2xl bg-[#F5E8DE] text-[#C8744A] flex items-center justify-center">
            <Flame size={20} />
          </span>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Current streak</div>
            <div className="font-display text-2xl leading-none mt-0.5 tabular-nums">{streak} days</div>
          </div>
        </div>
        <div className="meadow-card p-4 flex items-center gap-3.5">
          <span className="h-11 w-11 rounded-2xl bg-[#E8F0E9] text-[#5B8065] flex items-center justify-center">
            <Check size={20} />
          </span>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Pending today</div>
            <div className="font-display text-2xl leading-none mt-0.5 tabular-nums">
              {Math.max(0, habits.length - completedCount)}
            </div>
          </div>
        </div>
        <div className="meadow-card p-4 flex items-center gap-3.5">
          <span className="h-11 w-11 rounded-2xl bg-[#ECEAF5] text-[#7A76B5] flex items-center justify-center">
            <Trophy size={20} />
          </span>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Best habit streak</div>
            <div className="font-display text-2xl leading-none mt-0.5 tabular-nums">
              {habits.reduce((m, h) => Math.max(m, computeHabitBestStreak(h.id, habitLogs)), 0)} days
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="meadow-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'completed', 'pending'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                statusFilter === tab
                  ? 'bg-[var(--accent-walnut)] text-[#FCF9F4]'
                  : 'bg-[var(--bg-card-alt)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]'
              }`}
            >
              {tab}
            </button>
          ))}
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'all' | LifeCategory)}
            aria-label="Filter by category"
            className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-card-alt)] px-3.5 py-1.5 text-xs text-[var(--text-secondary)]"
          >
            <option value="all">All categories</option>
            {(Object.keys(CATEGORY_META) as LifeCategory[]).map((k) => (
              <option key={k} value={k}>
                {CATEGORY_META[k].label}
              </option>
            ))}
          </select>
        </div>
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search habits..."
            className="w-full rounded-full bg-[var(--bg-card-alt)] border border-[var(--border-soft)] pl-9 pr-4 py-1.5 text-xs outline-none focus:border-[var(--accent-walnut)]"
          />
        </div>
      </div>

      {/* Card Grid */}
      {filtered.length === 0 ? (
        <div className="meadow-card p-12 text-center">
          <p className="font-display text-2xl text-[var(--text-primary)]">No habits match this filter</p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Try clearing your search or plant a brand new ritual.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filtered.map((h) => (
            <div key={h.id} className="flex flex-col gap-1.5">
              <HabitCardTile
                habit={h}
                entry={habitLogs[todayKey]?.[h.id]}
                streak={computeHabitStreak(h.id, habitLogs)}
                onToggle={() => toggleHabitComplete(h.id, todayKey)}
                onIncrement={() => incrementHabitProgress(h.id, h.stepValue, todayKey)}
                onEdit={() => onEditHabit(h)}
                onDelete={() => deleteHabit(h.id)}
              />
              <div className="flex items-center justify-between px-2 text-[11px] text-[var(--text-muted)]">
                <span>{CATEGORY_META[h.category].label}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setHistoryHabit(h)}
                    className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                  >
                    <History size={11} /> History
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHabit(h.id)}
                    className="inline-flex items-center gap-1 hover:text-[#B24E4E]"
                  >
                    <Trash2 size={11} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Habit Detail & 70-day History Modal */}
      <Modal
        open={!!historyHabit}
        onClose={() => setHistoryHabit(null)}
        title={historyHabit?.name || ''}
        subtitle={historyHabit?.description}
      >
        {historyHabit && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 rounded-2xl p-4" style={{ backgroundColor: historyHabit.tintBg }}>
              <div className="flex items-center gap-3">
                <div
                  className="h-11 w-11 rounded-2xl flex items-center justify-center text-white"
                  style={{ backgroundColor: historyHabit.accentColor }}
                >
                  <HabitIcon name={historyHabit.iconName} size={20} />
                </div>
                <div>
                  <div className="text-xs font-medium text-[#5A544B]">
                    {CATEGORY_META[historyHabit.category].label} · {historyHabit.frequency}
                  </div>
                  <div className="text-sm font-semibold text-[#2E302B] tabular-nums mt-0.5">
                    Streak: {computeHabitStreak(historyHabit.id, habitLogs)} · Best:{' '}
                    {computeHabitBestStreak(historyHabit.id, habitLogs)} days
                  </div>
                </div>
              </div>
              <BotanicalFlower
                variant={historyHabit.flowerVariant}
                color={historyHabit.flowerColor}
                bloomed={!!habitLogs[todayKey]?.[historyHabit.id]?.completed}
                size={46}
              />
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] mb-2.5">
                Last 10 weeks (click any day to toggle)
              </div>
              <div className="grid grid-cols-10 gap-1.5">
                {historyDays.map((day) => {
                  const done = !!habitLogs[day.key]?.[historyHabit.id]?.completed;
                  return (
                    <button
                      key={day.key}
                      type="button"
                      onClick={() => toggleHabitComplete(historyHabit.id, day.key)}
                      title={`${day.label}: ${done ? 'Completed' : 'Not completed'}`}
                      className="h-7 rounded-md text-[10px] font-medium transition-transform hover:scale-110 flex items-center justify-center"
                      style={{
                        backgroundColor: done ? historyHabit.accentColor : 'var(--bg-card-muted)',
                        color: done ? '#FFFFFF' : 'var(--text-muted)',
                      }}
                    >
                      {format(addDays(new Date(`${day.key}T12:00:00`), 0), 'd')}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--border-soft)]">
              <button
                type="button"
                onClick={() => {
                  deleteHabit(historyHabit.id);
                  setHistoryHabit(null);
                }}
                className="inline-flex items-center gap-1.5 text-sm text-[#B24E4E]"
              >
                <Trash2 size={14} /> Delete habit
              </button>
              <button
                type="button"
                onClick={() => {
                  const h = historyHabit;
                  setHistoryHabit(null);
                  onEditHabit(h);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-walnut)] text-[#FCF9F4] px-5 py-2 text-sm font-medium"
              >
                <Pencil size={14} /> Edit habit
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
