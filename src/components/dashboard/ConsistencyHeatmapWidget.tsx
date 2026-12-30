import React, { useMemo, useState } from 'react';
import { format, startOfWeek, addDays, subWeeks } from 'date-fns';
import { useMeadowStore } from '../../store/useMeadowStore';
import { toDateKey } from '../../utils/date';

interface ConsistencyHeatmapWidgetProps {
  weeks?: number;
}

export const ConsistencyHeatmapWidget: React.FC<ConsistencyHeatmapWidgetProps> = ({
  weeks = 37,
}) => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const [hovered, setHovered] = useState<{ date: string; done: number; total: number } | null>(null);

  const todayKey = toDateKey();
  const totalHabits = Math.max(1, habits.length);

  const columns = useMemo(() => {
    const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const firstWeekStart = subWeeks(thisWeekStart, weeks - 1);

    return Array.from({ length: weeks }, (_, wIdx) => {
      const colStart = addDays(firstWeekStart, wIdx * 7);
      return Array.from({ length: 7 }, (_, dIdx) => {
        const d = addDays(colStart, dIdx);
        const key = toDateKey(d);
        const day = habitLogs[key] || {};
        const done = habits.filter((h) => day[h.id]?.completed).length;
        const ratio = key > todayKey ? -1 : done / totalHabits;
        const level =
          ratio < 0
            ? -1
            : done === 0
              ? 0
              : ratio < 0.25
                ? 1
                : ratio < 0.5
                  ? 2
                  : ratio < 0.78
                    ? 3
                    : 4;
        return { key, d, done, level };
      });
    });
  }, [habits, habitLogs, todayKey, totalHabits, weeks]);

  const colorVar = (level: number) => {
    if (level < 0) return 'transparent';
    return `var(--heat-${level})`;
  };

  return (
    <section className="meadow-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 className="font-display text-[30px] leading-none text-[var(--text-primary)]">
          Consistency, last {weeks} weeks
        </h2>
        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
          {hovered ? (
            <span className="font-medium text-[var(--text-primary)] tabular-nums">
              {format(new Date(`${hovered.date}T12:00:00`), 'EEE d MMM')}: {hovered.done} / {hovered.total} habits
            </span>
          ) : (
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className="h-3 w-3 rounded-[3px]"
                  style={{ backgroundColor: colorVar(lvl) }}
                />
              ))}
              <span>More</span>
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-grid grid-flow-col gap-[5px] min-w-full justify-between">
          {columns.map((col, wIdx) => (
            <div key={wIdx} className="grid grid-rows-7 gap-[5px]">
              {col.map((cell) => {
                const isToday = cell.key === todayKey;
                return (
                  <div
                    key={cell.key}
                    onMouseEnter={() =>
                      cell.level >= 0 &&
                      setHovered({ date: cell.key, done: cell.done, total: habits.length })
                    }
                    onMouseLeave={() => setHovered(null)}
                    style={{ backgroundColor: colorVar(cell.level) }}
                    className={`h-[14px] w-[14px] sm:h-[15px] sm:w-[15px] rounded-[4px] transition-transform hover:scale-125 ${
                      isToday ? 'ring-2 ring-[var(--accent-walnut)] ring-offset-1 ring-offset-[var(--bg-card)]' : ''
                    } ${cell.level < 0 ? 'opacity-0 pointer-events-none' : ''}`}
                    aria-label={cell.level >= 0 ? `${cell.key}: ${cell.done} completed` : undefined}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
