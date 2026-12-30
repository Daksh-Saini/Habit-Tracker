import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Heart,
  Languages,
  Leaf,
  Link2,
  Minus,
  MoreHorizontal,
  Pencil,
  PiggyBank,
  Plus,
  Rocket,
  Star,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { ProgressRing } from '../components/common/ProgressRing';
import { useMeadowStore } from '../store/useMeadowStore';
import type { Goal, GoalCategory } from '../types';
import { CATEGORY_META, computeGoalProgress } from '../utils/calculations';
import { formatMonthYear } from '../utils/date';

const GOAL_ICON = {
  leaf: Leaf,
  book: BookOpen,
  rocket: Rocket,
  languages: Languages,
  piggy: PiggyBank,
  heart: Heart,
  target: Target,
  star: Star,
};

interface GoalsPageProps {
  onAddGoal: () => void;
  onEditGoal: (goal: Goal) => void;
}

export const GoalsPage: React.FC<GoalsPageProps> = ({
  onAddGoal,
  onEditGoal,
}) => {
  const goals = useMeadowStore((s) => s.goals);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const books = useMeadowStore((s) => s.books);
  const adjustGoalValue = useMeadowStore((s) => s.adjustGoalValue);
  const addMilestone = useMeadowStore((s) => s.addMilestone);
  const toggleMilestone = useMeadowStore((s) => s.toggleMilestone);
  const deleteMilestone = useMeadowStore((s) => s.deleteMilestone);
  const deleteGoal = useMeadowStore((s) => s.deleteGoal);

  const [tab, setTab] = useState<'goals' | 'board'>('goals');
  const [catFilter, setCatFilter] = useState<'all' | GoalCategory>('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'progress'>('deadline');
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const enriched = goals
    .map((g) => ({ goal: g, prog: computeGoalProgress(g, habitLogs, books) }))
    .filter(({ goal }) => (catFilter === 'all' ? true : goal.category === catFilter))
    .sort((a, b) =>
      sortBy === 'deadline'
        ? a.goal.targetDate.localeCompare(b.goal.targetDate)
        : b.prog.pct - a.prog.pct
    );

  const achievedCount = enriched.filter(({ prog, goal }) => prog.pct >= 100 || goal.status === 'completed').length;
  const activeCount = enriched.length - achievedCount;
  const nextYear = new Date().getFullYear() + 1;

  return (
    <div className="space-y-5 pb-6">
      {/* Header matching reference t_15.5.png */}
      <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Goals</p>
          <h1 className="font-display text-[48px] sm:text-[56px] leading-[0.98] text-[var(--text-primary)] mt-1">
            Where you&apos;re headed
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] tabular-nums">
            {activeCount} active, {achievedCount} achieved
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setTab('goals')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                tab === 'goals'
                  ? 'bg-[var(--bg-card-muted)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Goals
            </button>
            <button
              type="button"
              onClick={() => setTab('board')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                tab === 'board'
                  ? 'bg-[var(--bg-card-muted)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {nextYear} board
            </button>
          </div>
          <button
            type="button"
            onClick={onAddGoal}
            className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-5 py-2 text-sm font-medium inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={15} />
            <span>Goal</span>
          </button>
        </div>
      </div>

      {/* Category Filter & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'personal', 'academic', 'career', 'health', 'financial', 'learning'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                catFilter === c
                  ? 'bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)]'
                  : 'bg-[var(--bg-card)] border border-[var(--border-soft)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]'
              }`}
            >
              {c === 'all' ? 'All goals' : c}
            </button>
          ))}
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'deadline' | 'progress')}
          aria-label="Sort goals"
          className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs text-[var(--text-secondary)]"
        >
          <option value="deadline">Sort by deadline</option>
          <option value="progress">Sort by progress</option>
        </select>
      </div>

      {/* GOALS 2-COLUMN CARDS (matching reference t_15.5.png) */}
      {enriched.length === 0 ? (
        <div className="meadow-card p-12 text-center space-y-3">
          <p className="font-display text-3xl text-[var(--text-primary)]">
            {goals.length === 0 ? 'Set your first direction' : 'No goals in this category'}
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            Create a goal with milestones or a target counter to track your progress here.
          </p>
          <button
            type="button"
            onClick={onAddGoal}
            className="mt-2 rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-5 py-2 text-sm font-medium inline-flex items-center gap-1.5"
          >
            <Plus size={15} /> New goal
          </button>
        </div>
      ) : tab === 'goals' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {enriched.map(({ goal, prog }) => {
            const Icon = GOAL_ICON[goal.iconName] || Target;
            const catLabel = CATEGORY_META[goal.lifeCategory].label;
            const step = goal.unitPrefix === '$' ? 100 : goal.unit === 'hours' ? 1 : 1;

            return (
              <article key={goal.id} className="meadow-card p-6 relative flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className="h-11 w-11 rounded-2xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${goal.color}20`, color: goal.color }}
                    >
                      <Icon size={20} strokeWidth={1.8} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-medium text-[var(--text-muted)]">
                        {catLabel} · by {formatMonthYear(goal.targetDate)}
                      </div>
                      <h2 className="font-display text-[30px] leading-[1.08] text-[var(--text-primary)] mt-0.5">
                        {goal.title}
                      </h2>
                      {goal.subtitle && (
                        <p className="mt-1 text-[13px] italic text-[var(--text-secondary)]">
                          {goal.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Progress Ring + Quick Delete + Menu */}
                  <div className="flex items-start gap-1 shrink-0">
                    <ProgressRing
                      value={prog.pct}
                      size={58}
                      strokeWidth={4.5}
                      color={goal.color}
                      trackColor="rgba(120,100,76,0.12)"
                    >
                      <span className="text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                        {prog.pct}%
                      </span>
                    </ProgressRing>
                    <div className="flex flex-col items-center gap-0.5 relative">
                      <button
                        type="button"
                        onClick={() => deleteGoal(goal.id)}
                        title={`Delete ${goal.title}`}
                        aria-label={`Delete ${goal.title}`}
                        className="h-7 w-7 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[#B24E4E] hover:bg-[#F9EAEA] transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMenuOpenId((id) => (id === goal.id ? null : goal.id))}
                        aria-label={`Options for ${goal.title}`}
                        className="h-7 w-7 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-card-muted)]"
                      >
                        <MoreHorizontal size={16} />
                      </button>
                      {menuOpenId === goal.id && (
                        <div
                          className="absolute right-0 top-14 z-20 w-36 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-[var(--shadow-float)] py-1.5 text-xs font-medium"
                          onMouseLeave={() => setMenuOpenId(null)}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpenId(null);
                              onEditGoal(goal);
                            }}
                            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[var(--bg-card-muted)]"
                          >
                            <Pencil size={13} /> Edit goal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpenId(null);
                              deleteGoal(goal.id);
                            }}
                            className="w-full px-3 py-1.5 flex items-center gap-2 text-[#B24E4E] hover:bg-[#F9EAEA]"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Body */}
                {goal.progressMode === 'milestones' ? (
                  <div className="space-y-2.5">
                    {goal.milestones.map((m) => (
                      <div key={m.id} className="flex items-center gap-2 group">
                        <button
                          type="button"
                          onClick={() => toggleMilestone(goal.id, m.id)}
                          className="flex-1 flex items-center gap-3 text-left min-w-0"
                        >
                          <span
                            className="h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                            style={{
                              borderColor: m.completed ? goal.color : 'var(--border-medium)',
                              backgroundColor: m.completed ? goal.color : 'transparent',
                              color: '#FFFFFF',
                            }}
                          >
                            {m.completed && <Check size={12} strokeWidth={2.8} />}
                          </span>
                          <span
                            className={`text-sm truncate ${
                              m.completed
                                ? 'line-through text-[var(--text-muted)]'
                                : 'text-[var(--text-primary)] group-hover:text-[var(--accent-walnut)]'
                            }`}
                          >
                            {m.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMilestone(goal.id, m.id)}
                          title={`Delete milestone “${m.title}”`}
                          aria-label={`Delete milestone ${m.title}`}
                          className="h-6 w-6 rounded-full flex items-center justify-center text-[var(--text-muted)]/75 hover:text-[#B24E4E] hover:bg-[#F9EAEA] transition-colors shrink-0"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const val = milestoneInputs[goal.id] || '';
                        if (!val.trim()) return;
                        addMilestone(goal.id, val);
                        setMilestoneInputs((prev) => ({ ...prev, [goal.id]: '' }));
                      }}
                      className="flex items-center gap-2 pt-1"
                    >
                      <Plus size={14} className="text-[var(--text-muted)] shrink-0 ml-0.5" />
                      <input
                        value={milestoneInputs[goal.id] || ''}
                        onChange={(e) =>
                          setMilestoneInputs((prev) => ({ ...prev, [goal.id]: e.target.value }))
                        }
                        placeholder="Add a milestone"
                        className="flex-1 bg-transparent text-xs outline-none placeholder:text-[var(--text-muted)] border-b border-transparent focus:border-[var(--border-medium)] py-1"
                      />
                    </form>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm text-[var(--text-secondary)] tabular-nums">
                        <span className="font-display text-2xl text-[var(--text-primary)]">
                          {goal.unitPrefix || ''}
                          {prog.current.toLocaleString()}
                          {goal.unit ? ` ${goal.unit}` : ''}
                        </span>{' '}
                        of {goal.unitPrefix || ''}
                        {prog.target.toLocaleString()}
                        {goal.unit ? ` ${goal.unit}` : ''}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustGoalValue(goal.id, -step)}
                          aria-label={`Decrease ${goal.title}`}
                          className="h-7 w-7 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card-alt)] hover:bg-[var(--bg-card-muted)] flex items-center justify-center"
                        >
                          <Minus size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustGoalValue(goal.id, step)}
                          aria-label={`Increase ${goal.title}`}
                          className="h-7 w-7 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card-alt)] hover:bg-[var(--bg-card-muted)] flex items-center justify-center"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-card-muted)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${prog.pct}%`, backgroundColor: goal.color }}
                      />
                    </div>
                    {prog.autoLabel && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <Link2 size={12} />
                        <span>{prog.autoLabel}</span>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        /* Visual Year Vision Board */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enriched.map(({ goal, prog }) => (
            <div
              key={goal.id}
              onClick={() => onEditGoal(goal)}
              className="cursor-pointer rounded-[26px] border border-[var(--border-soft)] p-6 flex flex-col justify-between min-h-[210px] shadow-[var(--shadow-card)] hover:-translate-y-1 transition-transform"
              style={{ background: `linear-gradient(155deg, ${goal.color}24 0%, var(--bg-card) 85%)` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: goal.color }}>
                  {CATEGORY_META[goal.lifeCategory].label}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                    {prog.pct}%
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteGoal(goal.id);
                    }}
                    title={`Delete ${goal.title}`}
                    aria-label={`Delete ${goal.title}`}
                    className="h-6 w-6 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[#B24E4E] hover:bg-[#F9EAEA] transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="my-4">
                <h3 className="font-display text-3xl leading-tight">{goal.title}</h3>
                {goal.subtitle && (
                  <p className="text-xs italic text-[var(--text-secondary)] mt-2">{goal.subtitle}</p>
                )}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                Target · {formatMonthYear(goal.targetDate)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
