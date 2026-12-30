import React, { useMemo } from 'react';
import { format, subDays } from 'date-fns';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Flame, Target, TrendingUp, Zap } from 'lucide-react';
import { ConsistencyHeatmapWidget } from '../components/dashboard/ConsistencyHeatmapWidget';
import { useMeadowStore } from '../store/useMeadowStore';
import {
  computeGardenProgress,
  computeGlobalStreak,
  computeGoalProgress,
  computeHabitStreak,
  computeLifeBalance,
  computeTotalXp,
} from '../utils/calculations';
import { toDateKey } from '../utils/date';

export const InsightsPage: React.FC = () => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const hydrationLogs = useMeadowStore((s) => s.hydrationLogs);
  const goals = useMeadowStore((s) => s.goals);
  const books = useMeadowStore((s) => s.books);
  const bonusXp = useMeadowStore((s) => s.bonusXp);
  const settings = useMeadowStore((s) => s.settings);

  const todayKey = toDateKey();
  const totalXp = useMemo(() => computeTotalXp(habits, habitLogs, bonusXp), [habits, habitLogs, bonusXp]);
  const garden = computeGardenProgress(totalXp);
  const streak = useMemo(() => computeGlobalStreak(habits, habitLogs), [habits, habitLogs]);
  const balance = useMemo(
    () => computeLifeBalance(habits, habitLogs, goals, books, todayKey),
    [habits, habitLogs, goals, books, todayKey]
  );

  // 14-day completion trend
  const dailyTrend = useMemo(() => {
    const today = new Date();
    const denom = Math.max(1, habits.length);
    return Array.from({ length: 14 }, (_, i) => {
      const d = subDays(today, 13 - i);
      const key = toDateKey(d);
      const done = habits.filter((h) => habitLogs[key]?.[h.id]?.completed).length;
      return {
        label: format(d, 'd MMM'),
        completed: done,
        pct: Math.round((done / denom) * 100),
      };
    });
  }, [habits, habitLogs]);

  // 14-day hydration history
  const waterData = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 14 }, (_, i) => {
      const d = subDays(today, 13 - i);
      const key = toDateKey(d);
      return {
        label: format(d, 'EEEEE d'),
        glasses: hydrationLogs[key] ?? 0,
      };
    });
  }, [hydrationLogs]);

  const avgCompletion = useMemo(() => {
    if (dailyTrend.length === 0) return 0;
    return Math.round(dailyTrend.reduce((s, d) => s + d.pct, 0) / dailyTrend.length);
  }, [dailyTrend]);

  const topStreaks = useMemo(
    () =>
      [...habits]
        .map((h) => ({ habit: h, streak: computeHabitStreak(h.id, habitLogs) }))
        .sort((a, b) => b.streak - a.streak)
        .slice(0, 6),
    [habits, habitLogs]
  );

  const avgGoalPct = useMemo(() => {
    if (goals.length === 0) return 0;
    return Math.round(
      goals.reduce((s, g) => s + computeGoalProgress(g, habitLogs, books).pct, 0) / goals.length
    );
  }, [goals, habitLogs, books]);

  if (habits.length === 0 && goals.length === 0) {
    return (
      <div className="space-y-4 pt-2">
        <h1 className="font-display text-[50px] leading-none">Insights</h1>
        <div className="meadow-card p-12 text-center">
          <p className="font-display text-3xl">Your analytics will bloom soon</p>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Plant a few habits or create goals to begin tracking real trends over time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-6">
      <div className="pt-1">
        <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
          Analytics &amp; Trends
        </p>
        <h1 className="font-display text-[48px] sm:text-[54px] leading-none mt-1">
          Insights
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Real patterns from your stored habit, hydration, goal, and orchard history.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="meadow-card p-5 flex items-center gap-3.5">
          <span className="h-11 w-11 rounded-2xl bg-[#E8F1E9] text-[#5B8065] flex items-center justify-center">
            <TrendingUp size={20} />
          </span>
          <div>
            <div className="text-xs text-[var(--text-muted)]">14-day average</div>
            <div className="font-display text-3xl leading-none tabular-nums mt-0.5">{avgCompletion}%</div>
          </div>
        </div>
        <div className="meadow-card p-5 flex items-center gap-3.5">
          <span className="h-11 w-11 rounded-2xl bg-[#F5E8DF] text-[#C8744A] flex items-center justify-center">
            <Flame size={20} />
          </span>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Active streak</div>
            <div className="font-display text-3xl leading-none tabular-nums mt-0.5">{streak}d</div>
          </div>
        </div>
        <div className="meadow-card p-5 flex items-center gap-3.5">
          <span className="h-11 w-11 rounded-2xl bg-[#ECEAF5] text-[#7A76B5] flex items-center justify-center">
            <Target size={20} />
          </span>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Avg goal progress</div>
            <div className="font-display text-3xl leading-none tabular-nums mt-0.5">{avgGoalPct}%</div>
          </div>
        </div>
        <div className="meadow-card p-5 flex items-center gap-3.5">
          <span className="h-11 w-11 rounded-2xl bg-[#F4ECE1] text-[#8C623F] flex items-center justify-center">
            <Zap size={20} />
          </span>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Garden XP</div>
            <div className="font-display text-3xl leading-none tabular-nums mt-0.5">
              {totalXp.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="meadow-card p-6">
          <h2 className="font-display text-3xl leading-none mb-1">Daily habit completion</h2>
          <p className="text-xs text-[var(--text-muted)] mb-4">Percentage of habits completed over the last 14 days</p>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="habitTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7FA186" stopOpacity={0.48} />
                    <stop offset="95%" stopColor="#7FA186" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,100,76,0.12)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid var(--border-soft)',
                    backgroundColor: 'var(--bg-card)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pct"
                  name="Completed %"
                  stroke="#5B8065"
                  strokeWidth={2.5}
                  fill="url(#habitTrendFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="meadow-card p-6">
          <h2 className="font-display text-3xl leading-none mb-1">Water consumption</h2>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Daily glasses logged vs goal ({settings.waterGoal} glasses)
          </p>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,100,76,0.12)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid var(--border-soft)',
                    backgroundColor: 'var(--bg-card)',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine y={settings.waterGoal} stroke="#4D7BA6" strokeDasharray="4 4" />
                <Bar dataKey="glasses" name="Glasses" fill="#6D9EC9" radius={[8, 8, 2, 2]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Category Performance + Top Streaks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="meadow-card p-6 lg:col-span-7">
          <h2 className="font-display text-3xl leading-none mb-4">Category performance</h2>
          <div className="space-y-3.5">
            {balance.categories.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{cat.label}</span>
                  <span className="tabular-nums text-[var(--text-secondary)]">{cat.score}%</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-card-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${cat.score}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="meadow-card p-6 lg:col-span-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl leading-none mb-4">Longest active streaks</h2>
            <div className="space-y-2.5">
              {topStreaks.map(({ habit, streak: st }) => (
                <div
                  key={habit.id}
                  className="flex items-center justify-between rounded-2xl bg-[var(--bg-card-alt)] px-4 py-2.5"
                >
                  <span className="text-sm font-medium truncate">{habit.name}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[#C8744A]">
                    <Flame size={13} /> {st} {habit.frequency === 'weekly' ? 'w' : 'd'}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-[#EBF3EC] dark:bg-[#27362A] p-3.5 text-xs text-[#3C5C41] dark:text-[#BDD9C0]">
            Garden status: <strong>Stage {garden.currentStage.stage} — {garden.currentStage.name}</strong> (Level {garden.level})
          </div>
        </section>
      </div>

      {/* Full 37-Week Heatmap */}
      <ConsistencyHeatmapWidget weeks={37} />
    </div>
  );
};
