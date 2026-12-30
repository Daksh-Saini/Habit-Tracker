import React from 'react';
import { BatteryMedium } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import { toDateKey } from '../../utils/date';

const MOODS: { value: 1 | 2 | 3 | 4 | 5; label: string; eyeStyle: string; mouthPath: string }[] = [
  { value: 1, label: 'Rough', eyeStyle: 'sad', mouthPath: 'M14 27 Q20 22 26 27' },
  { value: 2, label: 'Low', eyeStyle: 'flat', mouthPath: 'M15 26 Q20 24 25 26' },
  { value: 3, label: 'Okay', eyeStyle: 'flat', mouthPath: 'M15 25 L25 25' },
  { value: 4, label: 'Good', eyeStyle: 'happy', mouthPath: 'M14 23 Q20 29 26 23' },
  { value: 5, label: 'Great', eyeStyle: 'joy', mouthPath: 'M13 22 Q20 31 27 22 Z' },
];

export const MoodWidget: React.FC = () => {
  const moodLogs = useMeadowStore((s) => s.moodLogs);
  const setMood = useMeadowStore((s) => s.setMood);
  const todayKey = toDateKey();
  const entry = moodLogs[todayKey] || { mood: 4 as const, energy: 72 };

  return (
    <section className="meadow-card p-5 sm:p-6">
      <h2 className="font-display text-[30px] leading-none text-[var(--text-primary)] mb-4">
        How do you feel?
      </h2>

      <div className="flex items-center justify-between gap-1.5 mb-5">
        {MOODS.map((m) => {
          const active = entry.mood === m.value;
          return (
            <button
              key={m.value}
              type="button"
              onClick={() => setMood({ mood: m.value }, todayKey)}
              className="flex flex-col items-center gap-1.5 group focus:outline-none"
              aria-pressed={active}
            >
              <div
                className={`rounded-full p-0.5 transition-all duration-200 ${
                  active
                    ? 'scale-110 ring-2 ring-[#C58E3C] ring-offset-2 ring-offset-[var(--bg-card)] shadow-md'
                    : 'opacity-80 group-hover:opacity-100 group-hover:scale-105'
                }`}
              >
                <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
                  <defs>
                    <radialGradient id={`mood-${m.value}`} cx="38%" cy="32%" r="68%">
                      <stop offset="0%" stopColor="#FFE68C" />
                      <stop offset="100%" stopColor="#F2B84B" />
                    </radialGradient>
                  </defs>
                  <circle cx="20" cy="20" r="18" fill={`url(#mood-${m.value})`} />
                  {m.eyeStyle === 'joy' ? (
                    <>
                      <path d="M12 17 Q14.5 13.5 17 17" stroke="#5E401B" strokeWidth="2" strokeLinecap="round" fill="none" />
                      <path d="M23 17 Q25.5 13.5 28 17" stroke="#5E401B" strokeWidth="2" strokeLinecap="round" fill="none" />
                    </>
                  ) : m.eyeStyle === 'sad' ? (
                    <>
                      <circle cx="14" cy="17" r="2" fill="#5E401B" />
                      <circle cx="26" cy="17" r="2" fill="#5E401B" />
                      <path d="M11 13.5 L16 12" stroke="#5E401B" strokeWidth="1.4" strokeLinecap="round" />
                      <path d="M29 13.5 L24 12" stroke="#5E401B" strokeWidth="1.4" strokeLinecap="round" />
                    </>
                  ) : (
                    <>
                      <circle cx="14" cy="16.5" r="2" fill="#5E401B" />
                      <circle cx="26" cy="16.5" r="2" fill="#5E401B" />
                    </>
                  )}
                  <path
                    d={m.mouthPath}
                    stroke="#5E401B"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill={m.value === 5 ? '#5E401B' : 'none'}
                  />
                </svg>
              </div>
              <span
                className={`text-[11px] transition-colors ${
                  active ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-muted)]'
                }`}
              >
                {m.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Energy Slider */}
      <div>
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] mb-2">
          <span className="inline-flex items-center gap-1.5">
            <BatteryMedium size={14} className="text-[var(--text-muted)]" />
            <span>How&apos;s your energy?</span>
          </span>
          <span className="font-semibold tabular-nums text-[var(--text-primary)]">
            {entry.energy}%
          </span>
        </div>
        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={100}
            value={entry.energy}
            onChange={(e) => setMood({ energy: Number(e.target.value) }, todayKey)}
            aria-label="Daily energy level"
            className="meadow-slider w-full"
            style={{
              background: `linear-gradient(to right, var(--accent-walnut) 0%, var(--accent-walnut) ${entry.energy}%, var(--bg-card-muted) ${entry.energy}%, var(--bg-card-muted) 100%)`,
            }}
          />
        </div>
      </div>
    </section>
  );
};
