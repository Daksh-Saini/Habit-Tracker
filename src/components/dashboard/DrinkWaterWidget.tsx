import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronsUpDown, Minus, Plus } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import { toDateKey } from '../../utils/date';

export const DrinkWaterWidget: React.FC = () => {
  const hydrationLogs = useMeadowStore((s) => s.hydrationLogs);
  const settings = useMeadowStore((s) => s.settings);
  const pourWaterGlass = useMeadowStore((s) => s.pourWaterGlass);
  const setWaterGoal = useMeadowStore((s) => s.setWaterGoal);
  const updateSettings = useMeadowStore((s) => s.updateSettings);

  const [pouring, setPouring] = useState(false);
  const [goalMenuOpen, setGoalMenuOpen] = useState(false);

  const todayKey = toDateKey();
  const glasses = Math.max(0, hydrationLogs[todayKey] ?? 0);
  const goal = Math.max(1, settings.waterGoal);
  const pct = Math.min(100, Math.round((glasses / goal) * 100));
  const fillRatio = Math.min(1, glasses / goal);

  // Glass SVG geometry: top y=92 (width 156), bottom y=282 (width 120)
  const waterTopY = 278 - fillRatio * 158;

  const handlePour = () => {
    setPouring(true);
    pourWaterGlass(1, todayKey);
    window.setTimeout(() => setPouring(false), 950);
  };

  return (
    <section
      className="relative rounded-[26px] border border-[var(--border-soft)] shadow-[var(--shadow-card)] p-5 sm:p-6 flex flex-col justify-between overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, var(--card-water-from) 0%, var(--card-water-to) 100%)',
      }}
    >
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-[32px] leading-none text-[var(--text-primary)]">
            Drink water
          </h2>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)] tabular-nums">
            <strong className="font-semibold text-[var(--text-primary)]">{glasses}</strong> of {goal} glasses
            <span className="ml-1.5 opacity-75">· {pct}%</span>
          </p>
        </div>
        <span className="text-[11px] font-medium text-[var(--accent-water)] bg-white/75 dark:bg-white/10 rounded-full px-2.5 py-1 tabular-nums">
          {(glasses * settings.glassSizeMl / 1000).toFixed(2)}L
        </span>
      </div>

      {/* Illustrated Tapered Measuring Glass + Pouring Pitcher */}
      <div className="relative flex-1 flex items-center justify-center my-2 min-h-[270px]">
        <svg viewBox="0 0 260 300" className="w-full max-w-[260px] h-[270px]" aria-label={`Water glass ${glasses} of ${goal}`}>
          <defs>
            <clipPath id="water-glass-clip">
              <path d="M56 96 L204 96 L184 276 Q182 284 172 284 L88 284 Q78 284 76 276 Z" />
            </clipPath>
            <linearGradient id="water-liquid-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6D9EC9" />
              <stop offset="100%" stopColor="#4271A0" />
            </linearGradient>
            <linearGradient id="glass-sheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="82%" stopColor="#C8DFEF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.48" />
            </linearGradient>
          </defs>

          {/* Subtle shadow under glass */}
          <ellipse cx="130" cy="288" rx="60" ry="6" fill="#46688A" fillOpacity="0.14" />

          {/* Tilting Water Pitcher (appears & pours on click!) */}
          <motion.g
            initial={false}
            animate={
              pouring
                ? { rotate: -38, x: -16, y: 12, opacity: 1 }
                : { rotate: 8, x: 14, y: -18, opacity: 0 }
            }
            transition={{ type: 'spring', stiffness: 180, damping: 16 }}
            style={{ transformOrigin: '206px 46px' }}
          >
            {/* Handle */}
            <path d="M226 30 C244 30 244 64 222 66" stroke="#78A4C8" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            {/* Pitcher body */}
            <path
              d="M180 28 Q174 32 184 36 L186 72 Q188 80 198 80 L218 80 Q228 80 228 70 L226 26 Q204 20 180 28 Z"
              fill="#E5F1FA"
              stroke="#7AA5C7"
              strokeWidth="2"
            />
            {/* Water inside pitcher */}
            <path
              d="M185 48 Q206 54 226 48 L226 70 Q226 78 218 78 L198 78 Q190 78 188 70 Z"
              fill="#7DAAD0"
              fillOpacity="0.72"
            />
          </motion.g>

          {/* Pouring Water Stream */}
          <AnimatePresence>
            {pouring && (
              <motion.path
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                d={`M142 74 Q138 145 135 ${Math.min(255, waterTopY + 12)}`}
                stroke="#7CB1DE"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </AnimatePresence>

          {/* Glass back wall */}
          <path
            d="M52 94 L208 94 L187 278 Q185 288 173 288 L87 288 Q75 288 73 278 Z"
            fill="rgba(255,255,255,0.42)"
            stroke="rgba(128,154,176,0.45)"
            strokeWidth="2"
          />

          {/* Liquid clipped inside glass */}
          <g clipPath="url(#water-glass-clip)">
            <motion.g
              initial={false}
              animate={{ y: waterTopY }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            >
              {/* Wavy surface */}
              <svg x="0" y="-12" width="520" height="24" viewBox="0 0 520 24" className="animate-wave-slide">
                <path
                  d="M0 12 Q65 4 130 12 T260 12 T390 12 T520 12 L520 24 L0 24 Z"
                  fill="#83B3DA"
                  fillOpacity="0.65"
                />
              </svg>
              <rect x="44" y="0" width="172" height="220" fill="url(#water-liquid-grad)" />

              {/* Floating Ice Cubes */}
              {glasses > 0 && (
                <g opacity="0.72">
                  <rect x="88" y="4" width="28" height="24" rx="6" fill="#DCECF8" transform="rotate(-12 102 16)" stroke="#FFFFFF" strokeWidth="1.2" />
                  <rect x="122" y="2" width="26" height="22" rx="6" fill="#E3F1FB" transform="rotate(9 135 13)" stroke="#FFFFFF" strokeWidth="1.2" />
                  <rect x="150" y="9" width="24" height="21" rx="5" fill="#CFE4F5" transform="rotate(-6 162 19)" stroke="#FFFFFF" strokeWidth="1" />
                </g>
              )}

              {/* Rising micro bubbles */}
              {glasses > 0 &&
                [
                  [118, 42, 3.2], [134, 58, 2.4], [126, 76, 3.5],
                  [142, 92, 2.1], [110, 68, 2.2], [152, 50, 2.6],
                ].map(([bx, by, r], i) => (
                  <circle
                    key={i}
                    cx={bx}
                    cy={by}
                    r={r}
                    fill="#FFFFFF"
                    fillOpacity="0.5"
                    className="animate-float-slow"
                    style={{ animationDelay: `${i * 0.45}s`, animationDuration: '3.8s' }}
                  />
                ))}
            </motion.g>
          </g>

          {/* Front glass specular sheen & measuring ticks */}
          <path
            d="M56 96 L204 96 L184 276 Q182 284 172 284 L88 284 Q78 284 76 276 Z"
            fill="url(#glass-sheen)"
            pointerEvents="none"
          />
          <ellipse cx="130" cy="94" rx="78" ry="6.5" fill="none" stroke="rgba(128,154,176,0.52)" strokeWidth="2" />
          <g stroke="rgba(96,125,152,0.45)" strokeWidth="1.8" strokeLinecap="round">
            {[124, 152, 180, 208, 236, 260].map((y, idx) => (
              <line key={y} x1={184 - idx * 2} y1={y} x2={195 - idx * 2} y2={y} />
            ))}
          </g>
        </svg>

        {/* Goal adjust floating button */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2">
          <button
            type="button"
            onClick={() => setGoalMenuOpen((v) => !v)}
            title="Adjust daily water goal"
            aria-label="Adjust daily water goal"
            className="h-9 w-9 rounded-full bg-white/90 text-[#456684] shadow-md border border-[#C6D8E7] flex items-center justify-center hover:scale-105 transition-transform"
          >
            <ChevronsUpDown size={15} />
          </button>

          <AnimatePresence>
            {goalMenuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, x: 8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.92, x: 8 }}
                className="absolute right-11 top-1/2 -translate-y-1/2 z-20 w-52 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-[var(--shadow-float)] p-3.5 text-xs"
              >
                <div className="font-semibold text-[var(--text-primary)] mb-2">Hydration Goal</div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[var(--text-secondary)]">Daily glasses</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWaterGoal(goal - 1)}
                      className="h-6 w-6 rounded-full bg-[var(--bg-card-muted)] flex items-center justify-center"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-6 text-center font-semibold tabular-nums">{goal}</span>
                    <button
                      type="button"
                      onClick={() => setWaterGoal(goal + 1)}
                      className="h-6 w-6 rounded-full bg-[var(--bg-card-muted)] flex items-center justify-center"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Glass size</span>
                  <select
                    value={settings.glassSizeMl}
                    onChange={(e) => updateSettings({ glassSizeMl: Number(e.target.value) })}
                    className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-card-alt)] px-2 py-1 text-xs"
                  >
                    {[200, 250, 300, 350, 500].map((ml) => (
                      <option key={ml} value={ml}>
                        {ml} ml
                      </option>
                    ))}
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Controls: (-) and (+ Pour a glass) */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => pourWaterGlass(-1, todayKey)}
          disabled={glasses <= 0}
          aria-label="Remove one glass"
          className="h-11 w-11 shrink-0 rounded-full bg-white/85 dark:bg-white/10 text-[var(--text-primary)] border border-[#CBDCE9]/70 flex items-center justify-center hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Minus size={17} />
        </button>
        <button
          type="button"
          onClick={handlePour}
          className="flex-1 h-11 rounded-full bg-[#4D7BA6] hover:bg-[#416C94] text-white font-medium text-sm flex items-center justify-center gap-2 shadow-[0_6px_16px_-6px_rgba(61,105,148,0.6)] active:scale-[0.98] transition-all"
        >
          <Plus size={16} strokeWidth={2.4} />
          <span>Pour a glass</span>
        </button>
      </div>
    </section>
  );
};
