import React, { useMemo } from 'react';
import { Check, Flame, Lock, Snowflake, Sparkles, Zap } from 'lucide-react';
import { BotanicalFlower } from '../components/common/BotanicalFlower';
import { OrchardTreeSvg } from '../components/garden/OrchardTreeSvg';
import { useMeadowStore } from '../store/useMeadowStore';
import {
  computeGardenProgress,
  computeGlobalStreak,
  computeTodayXp,
  computeTotalXp,
  GARDEN_STAGES,
} from '../utils/calculations';
import { toDateKey } from '../utils/date';

export const GardenPage: React.FC = () => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const hydrationLogs = useMeadowStore((s) => s.hydrationLogs);
  const bonusXp = useMeadowStore((s) => s.bonusXp);
  const settings = useMeadowStore((s) => s.settings);
  const toggleHabitComplete = useMeadowStore((s) => s.toggleHabitComplete);

  const todayKey = toDateKey();
  const totalXp = useMemo(() => computeTotalXp(habits, habitLogs, bonusXp), [habits, habitLogs, bonusXp]);
  const todayXp = useMemo(() => computeTodayXp(habits, habitLogs, todayKey), [habits, habitLogs, todayKey]);
  const streak = useMemo(() => computeGlobalStreak(habits, habitLogs), [habits, habitLogs]);
  const garden = computeGardenProgress(totalXp);

  const waterRatio = Math.min(1, (hydrationLogs[todayKey] ?? 0) / Math.max(1, settings.waterGoal));
  const bloomedCount = habits.filter((h) => habitLogs[todayKey]?.[h.id]?.completed).length;

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
            Personal Growth Garden
          </p>
          <h1 className="font-display text-[48px] sm:text-[54px] leading-none mt-1">
            {garden.currentStage.name}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-xl">
            {garden.currentStage.description}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-soft)] px-3.5 py-2 text-xs font-semibold tabular-nums shadow-xs">
            <Flame size={14} className="text-[#C8744A]" /> {streak} day streak
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-soft)] px-3.5 py-2 text-xs font-semibold tabular-nums shadow-xs">
            <Zap size={14} className="text-[#8C623F]" /> {totalXp.toLocaleString()} XP total
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-soft)] px-3.5 py-2 text-xs font-semibold tabular-nums shadow-xs">
            <Snowflake size={14} className="text-[#5282AC]" /> {settings.streakFreezes} freezes
          </span>
        </div>
      </div>

      {/* Main Illustrated Orchard Sanctuary */}
      <section
        className="relative rounded-[28px] border border-[var(--border-soft)] shadow-[var(--shadow-card)] overflow-hidden p-6 sm:p-8"
        style={{
          background: 'linear-gradient(180deg, var(--card-orchard-from) 0%, var(--card-orchard-to) 100%)',
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 flex justify-center">
            <OrchardTreeSvg
              stage={garden.currentStage.stage}
              size={340}
              waterRatio={waterRatio}
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/75 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-[#3C6142] dark:text-[#CBE5CE]">
              <Sparkles size={13} /> Level {garden.level} · Stage {garden.currentStage.stage} of 6
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <span className="font-display text-3xl text-[var(--text-primary)]">
                  {garden.nextStage ? `Growing toward ${garden.nextStage.name}` : 'Full orchard reached'}
                </span>
                <span className="text-sm font-semibold tabular-nums text-[var(--text-secondary)]">
                  {garden.stageProgressPct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#5F9667] transition-all duration-700"
                  style={{ width: `${garden.stageProgressPct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[var(--text-secondary)] tabular-nums">
                {garden.nextStage
                  ? `${garden.xpUntilNextStage.toLocaleString()} more growth points needed to unlock ${garden.nextStage.name}.`
                  : 'Every new completed habit keeps your sanctuary flourishing.'}{' '}
                <strong className="text-[var(--text-primary)]">+{todayXp} XP earned today.</strong>
              </p>
            </div>

            {/* Growth formula transparency */}
            <div className="rounded-2xl bg-white/65 dark:bg-white/5 border border-white/60 dark:border-white/10 p-4 text-xs text-[var(--text-secondary)] space-y-1">
              <div className="font-semibold text-[var(--text-primary)]">How your garden grows</div>
              <p>
                Every completed habit awards <strong>10–25 XP</strong> based on effort, partial progress adds
                proportional XP, mindfulness sessions add <strong>+15 XP</strong>, and finishing tasks or goals
                awards milestone growth points. Your pond widens automatically as you log today&apos;s water glasses.
              </p>
            </div>
          </div>
        </div>

        {/* Today's Living Flower Bed */}
        <div className="mt-8 pt-6 border-t border-black/10 dark:border-white/10">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display text-2xl text-[var(--text-primary)]">
              Today&apos;s flower bed
            </h2>
            <span className="text-xs text-[var(--text-secondary)] tabular-nums">
              {bloomedCount} of {habits.length} in bloom (tap any flower to tend)
            </span>
          </div>
          {habits.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-medium)] bg-white/40 dark:bg-white/5 py-8 px-4 text-center text-sm text-[var(--text-secondary)]">
              Plant your first habit to watch living flowers appear across your orchard.
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-3">
              {habits.map((h) => {
                const done = !!habitLogs[todayKey]?.[h.id]?.completed;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHabitComplete(h.id, todayKey)}
                    className="group flex flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
                  >
                    <div className="animate-sway">
                      <BotanicalFlower
                        variant={h.flowerVariant}
                        color={h.flowerColor}
                        bloomed={done}
                        size={44}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[var(--text-secondary)] text-center leading-tight line-clamp-2">
                      {h.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Growth Stages Timeline */}
      <section className="meadow-card p-6">
        <h2 className="font-display text-[32px] leading-none mb-5">Growth stages</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GARDEN_STAGES.map((st) => {
            const unlocked = totalXp >= st.minXp;
            const isCurrent = garden.currentStage.stage === st.stage;
            return (
              <div
                key={st.stage}
                className={`rounded-2xl border p-4 transition-colors ${
                  isCurrent
                    ? 'border-[#5F9667] bg-[#EAF3EC] dark:bg-[#2A3A2D]'
                    : unlocked
                      ? 'border-[var(--border-soft)] bg-[var(--bg-card-alt)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card-alt)]/50 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Stage {st.stage}
                  </span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#5F9667]/20 text-[#3F6E47] dark:text-[#A9D5AE] px-2 py-0.5 text-[10px] font-semibold">
                      <Check size={11} /> {isCurrent ? 'Current' : 'Unlocked'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--text-muted)] tabular-nums">
                      <Lock size={11} /> {st.minXp.toLocaleString()} XP
                    </span>
                  )}
                </div>
                <div className="font-display text-2xl leading-none">{st.name}</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                  {st.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
