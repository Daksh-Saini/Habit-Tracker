import React, { useMemo } from 'react';
import { Flame, Snowflake } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import {
  computeGardenProgress,
  computeGlobalStreak,
  computeTodayXp,
  computeTotalXp,
} from '../../utils/calculations';
import { toDateKey } from '../../utils/date';
import { OrchardTreeSvg } from '../garden/OrchardTreeSvg';

export const OrchardWidget: React.FC = () => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const bonusXp = useMeadowStore((s) => s.bonusXp);
  const settings = useMeadowStore((s) => s.settings);
  const setRoute = useMeadowStore((s) => s.setRoute);

  const todayKey = toDateKey();
  const totalXp = useMemo(() => computeTotalXp(habits, habitLogs, bonusXp), [habits, habitLogs, bonusXp]);
  const todayXp = useMemo(() => computeTodayXp(habits, habitLogs, todayKey), [habits, habitLogs, todayKey]);
  const streak = useMemo(() => computeGlobalStreak(habits, habitLogs), [habits, habitLogs]);
  const garden = computeGardenProgress(totalXp);

  return (
    <button
      type="button"
      onClick={() => setRoute('garden')}
      className="group relative w-full h-full min-h-[296px] rounded-[26px] border border-[var(--border-soft)] shadow-[var(--shadow-card)] overflow-hidden p-5 text-left flex flex-col justify-between transition-transform hover:-translate-y-0.5"
      style={{
        background: 'linear-gradient(180deg, var(--card-orchard-from) 0%, var(--card-orchard-to) 100%)',
      }}
    >
      {/* Header */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-[30px] leading-none text-[var(--text-primary)]">
            Orchard
          </h2>
          <p className="mt-1 text-[11.5px] text-[var(--text-secondary)] tabular-nums">
            Level {garden.level} ·{' '}
            {garden.nextStage
              ? `${garden.xpUntilNextStage} XP to ${garden.nextStage.name}`
              : 'Blooming garden'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/75 dark:bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-[#5E4A39] dark:text-[#EDE4D8] tabular-nums">
            <Flame size={11} className="text-[#C8744A]" />
            {streak}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/75 dark:bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-[#4B7694] dark:text-[#BFD7EA] tabular-nums">
            <Snowflake size={11} />
            {settings.streakFreezes}
          </span>
        </div>
      </div>

      {/* Stage-Reactive Tree Illustration */}
      <div className="relative flex-1 flex items-end justify-center my-1">
        <OrchardTreeSvg stage={garden.currentStage.stage} size={210} />
      </div>

      {/* Bottom XP Progress */}
      <div className="relative z-10 pt-2">
        <div className="h-2 rounded-full bg-black/[0.08] dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#6FA276] transition-all duration-700"
            style={{ width: `${garden.stageProgressPct}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
          <span>{garden.currentStage.name}</span>
          <span className="font-medium">{todayXp} earned today</span>
        </div>
      </div>
    </button>
  );
};
