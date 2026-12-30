import React from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import { toDateKey } from '../../utils/date';

export const TopThreeWidget: React.FC = () => {
  const tasks = useMeadowStore((s) => s.tasks);
  const toggleTaskComplete = useMeadowStore((s) => s.toggleTaskComplete);
  const deleteTask = useMeadowStore((s) => s.deleteTask);
  const setRoute = useMeadowStore((s) => s.setRoute);

  const todayKey = toDateKey();
  const topThree = tasks
    .filter((t) => t.isTopThree && t.dueDate === todayKey)
    .sort((a, b) => (a.topThreeOrder ?? 99) - (b.topThreeOrder ?? 99))
    .slice(0, 3);

  const doneCount = topThree.filter((t) => t.completed).length;
  const remaining = Math.max(0, topThree.length - doneCount);
  const firstPendingId = topThree.find((t) => !t.completed)?.id;

  return (
    <section className="meadow-card p-5 sm:p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="font-display text-[32px] leading-none text-[var(--text-primary)]">
            Top 3 today
          </h2>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)] tabular-nums">
            {doneCount} done, {remaining} to go
          </p>
        </div>

        {/* Minimal golden sunrise emblem */}
        <svg width="44" height="28" viewBox="0 0 44 28" aria-hidden="true" className="shrink-0 mt-1">
          <g stroke="#E3C167" strokeWidth="1.6" strokeLinecap="round">
            <line x1="22" y1="4" x2="22" y2="8" />
            <line x1="12" y1="9" x2="14.5" y2="12" />
            <line x1="32" y1="9" x2="29.5" y2="12" />
            <line x1="7" y1="18" x2="10" y2="18.5" />
            <line x1="37" y1="18" x2="34" y2="18.5" />
          </g>
          <path d="M12 22 A10 10 0 0 1 32 22 Z" fill="#F0B94D" />
          <line x1="6" y1="22.5" x2="38" y2="22.5" stroke="#B7A48C" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>

      <div className="flex flex-col gap-2.5">
        {topThree.length === 0 ? (
          <button
            type="button"
            onClick={() => setRoute('planner')}
            className="rounded-[18px] border border-dashed border-[var(--border-medium)] bg-[var(--bg-card-alt)] py-8 px-4 flex flex-col items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Plus size={18} />
            <span>Choose your Top 3 in Daily Planner</span>
          </button>
        ) : (
          topThree.map((task, idx) => {
            const isHero = task.id === firstPendingId;
            return (
              <div
                key={task.id}
                className={`group w-full rounded-[18px] px-4 py-4 flex items-center gap-3 transition-all ${
                  isHero
                    ? 'bg-[var(--accent-walnut)] text-[#FCF9F4] shadow-[0_8px_20px_-8px_rgba(110,72,40,0.55)]'
                    : 'bg-[var(--bg-card-alt)] hover:bg-[var(--bg-card-muted)] text-[var(--text-primary)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTaskComplete(task.id)}
                  className="flex-1 flex items-center gap-3.5 text-left min-w-0 active:scale-[0.99] transition-transform"
                >
                  <div className="w-7 h-7 shrink-0 flex items-center justify-center">
                    {task.completed ? (
                      <span className="h-6 w-6 rounded-full bg-[var(--accent-walnut)] text-[#FCF9F4] flex items-center justify-center">
                        <Check size={13} strokeWidth={2.7} />
                      </span>
                    ) : (
                      <span
                        className={`font-display text-[28px] leading-none tabular-nums ${
                          isHero ? 'text-[#FBEBD7]' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[15px] font-medium leading-snug truncate ${
                      task.completed ? 'line-through text-[var(--text-muted)]' : ''
                    }`}
                  >
                    {task.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  title={`Delete ${task.title}`}
                  aria-label={`Delete ${task.title}`}
                  className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isHero
                      ? 'text-white/65 hover:text-white hover:bg-white/15'
                      : 'text-[var(--text-muted)]/75 hover:text-[#B24E4E] hover:bg-[#F9EAEA]'
                  }`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
