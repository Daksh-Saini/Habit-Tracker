import React, { useMemo } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Info } from 'lucide-react';
import { ProgressRing } from '../components/common/ProgressRing';
import { useMeadowStore } from '../store/useMeadowStore';
import { CATEGORY_META, computeLifeBalance } from '../utils/calculations';
import { toDateKey } from '../utils/date';

export const LifeBalancePage: React.FC = () => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const goals = useMeadowStore((s) => s.goals);
  const books = useMeadowStore((s) => s.books);

  const todayKey = toDateKey();
  const balance = useMemo(
    () => computeLifeBalance(habits, habitLogs, goals, books, todayKey),
    [habits, habitLogs, goals, books, todayKey]
  );

  const radarData = balance.categories.map((c) => ({
    subject: c.label.replace('Personal Development', 'Growth').replace('Mental Wellbeing', 'Mind'),
    score: c.score,
    fullMark: 100,
  }));

  return (
    <div className="space-y-5 pb-6">
      <div className="pt-1">
        <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
          Holistic Rhythm
        </p>
        <h1 className="font-display text-[48px] sm:text-[54px] leading-none mt-1">
          Life Balance
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-2xl">
          Every percentage below is computed directly from your last 7 days of habits plus linked goal progress — never arbitrary numbers.
        </p>
      </div>

      {/* Top Row: Overall + 3 Pillars + Radar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="meadow-card p-6 lg:col-span-5 flex flex-col justify-between gap-6">
          <div className="flex items-center gap-5">
            <ProgressRing
              value={balance.overall}
              size={104}
              strokeWidth={8}
              color="var(--accent-walnut)"
              trackColor="rgba(120,100,76,0.12)"
            >
              <span className="font-display text-4xl leading-none tabular-nums">
                {balance.overall}%
              </span>
            </ProgressRing>
            <div>
              <h2 className="font-display text-3xl leading-none">Overall Balance</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Equal average across your <strong>Body</strong>, <strong>Mind</strong>, and <strong>Life</strong> pillars.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {balance.pillars.map((p) => (
              <div key={p.pillar} className="rounded-2xl bg-[var(--bg-card-alt)] p-3.5 text-center">
                <div className="flex justify-center mb-2">
                  <ProgressRing value={p.score} size={52} strokeWidth={5} color={p.color}>
                    <span className="text-xs font-semibold tabular-nums">{p.score}%</span>
                  </ProgressRing>
                </div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">{p.label}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-soft)] p-3.5 flex gap-2.5 text-xs text-[var(--text-secondary)]">
            <Info size={15} className="shrink-0 mt-0.5 text-[var(--accent-walnut)]" />
            <span>
              <strong>Formula:</strong> Each daily habit contributes 7 units over the past week (weekly habits contribute their weekly target). Linked goals add 3 weighted units based on current completion %.
            </span>
          </div>
        </section>

        <section className="meadow-card p-6 lg:col-span-7 flex flex-col">
          <h2 className="font-display text-3xl leading-none mb-2">8-category balance wheel</h2>
          <div className="h-[300px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                <PolarGrid stroke="rgba(120,100,76,0.18)" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid var(--border-soft)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Radar
                  name="Score %"
                  dataKey="score"
                  stroke="#8C623F"
                  strokeWidth={2}
                  fill="#A9B99D"
                  fillOpacity={0.44}
                  isAnimationActive={false}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* 8 Category Detail Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {balance.categories.map((cat) => (
          <article key={cat.category} className="meadow-card p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full mb-2"
                  style={{ backgroundColor: cat.color }}
                />
                <h3 className="font-display text-2xl leading-tight">{cat.label}</h3>
                <p className="text-[11.5px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                  {CATEGORY_META[cat.category].description}
                </p>
              </div>
              <ProgressRing value={cat.score} size={50} strokeWidth={4.2} color={cat.color}>
                <span className="text-[11px] font-semibold tabular-nums">{cat.score}%</span>
              </ProgressRing>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--border-soft)]">
              <div className="h-1.5 rounded-full bg-[var(--bg-card-muted)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${cat.score}%`, backgroundColor: cat.color }}
                />
              </div>
              <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {cat.formulaText}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {cat.habitCount} {cat.habitCount === 1 ? 'habit' : 'habits'} · {cat.goalCount}{' '}
                {cat.goalCount === 1 ? 'goal' : 'goals'}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
