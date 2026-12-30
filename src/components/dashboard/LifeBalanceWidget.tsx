import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useMeadowStore } from '../../store/useMeadowStore';
import { computeLifeBalance } from '../../utils/calculations';
import { toDateKey } from '../../utils/date';

export const LifeBalanceWidget: React.FC = () => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const goals = useMeadowStore((s) => s.goals);
  const books = useMeadowStore((s) => s.books);
  const setRoute = useMeadowStore((s) => s.setRoute);

  const todayKey = toDateKey();
  const balance = useMemo(
    () => computeLifeBalance(habits, habitLogs, goals, books, todayKey),
    [habits, habitLogs, goals, books, todayKey]
  );

  const radii = [70, 54, 38];

  return (
    <button
      type="button"
      onClick={() => setRoute('balance')}
      className="meadow-card meadow-card-interactive p-5 sm:p-6 text-left flex flex-col justify-between w-full h-full"
    >
      <h2 className="font-display text-[30px] leading-none text-[var(--text-primary)] mb-2">
        Life balance
      </h2>

      <div className="flex items-center justify-between gap-4 flex-1">
        {/* Concentric 3-Ring Gauge matching video */}
        <div className="relative h-[164px] w-[164px] shrink-0">
          <svg viewBox="0 0 164 164" className="h-full w-full -rotate-90" aria-hidden="true">
            {balance.pillars.map((p, idx) => {
              const r = radii[idx];
              const circ = 2 * Math.PI * r;
              const offset = circ * (1 - p.score / 100);
              return (
                <g key={p.pillar}>
                  <circle
                    cx="82"
                    cy="82"
                    r={r}
                    fill="none"
                    stroke="rgba(120, 100, 76, 0.12)"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="82"
                    cy="82"
                    r={r}
                    fill="none"
                    stroke={p.color}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    initial={false}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  />
                </g>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display text-[30px] leading-none tabular-nums text-[var(--text-primary)]">
              {balance.overall}%
            </span>
          </div>
        </div>

        {/* Pillar Legend */}
        <div className="flex flex-col gap-3 flex-1 min-w-0 pr-1">
          {balance.pillars.map((p) => (
            <div key={p.pillar} className="flex items-center justify-between gap-2 text-sm">
              <span className="inline-flex items-center gap-2 text-[var(--text-primary)] font-medium">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: p.color }}
                />
                {p.label}
              </span>
              <span className="text-[var(--text-secondary)] tabular-nums text-[13px]">
                {p.score}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </button>
  );
};
