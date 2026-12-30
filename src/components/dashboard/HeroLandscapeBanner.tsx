import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, Moon, Sun, Sunrise, Sunset, Zap } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { TimeOfDay } from '../../types';
import {
  computeGlobalStreak,
  computeTodayXp,
} from '../../utils/calculations';
import { formatReadableDate, getDisplayGreeting, toDateKey } from '../../utils/date';
import { BotanicalFlower } from '../common/BotanicalFlower';

const SKY_STYLES: Record<
  TimeOfDay,
  {
    top: string;
    mid: string;
    horizon: string;
    hillFar: string;
    hillNear: string;
    lakeTop: string;
    lakeBot: string;
    sunColor: string;
    sunGlow: string;
    sunX: number;
    sunY: number;
    ink: string;
    subInk: string;
    pillBg: string;
    pillInk: string;
    isNight: boolean;
  }
> = {
  dawn: {
    top: '#8AA7C9',
    mid: '#D7C4D6',
    horizon: '#F6DFC8',
    hillFar: '#93B2A2',
    hillNear: '#5E8869',
    lakeTop: '#EED6CB',
    lakeBot: '#A8BFCF',
    sunColor: '#FFE5B4',
    sunGlow: '#FFD3A1',
    sunX: 520,
    sunY: 162,
    ink: '#243546',
    subInk: '#3D5061',
    pillBg: 'rgba(255, 250, 244, 0.72)',
    pillInk: '#3D3731',
    isNight: false,
  },
  morning: {
    top: '#6EA3D1',
    mid: '#B5D2E3',
    horizon: '#E7E9DC',
    hillFar: '#9DBDA2',
    hillNear: '#5B8F65',
    lakeTop: '#D9E5EC',
    lakeBot: '#A2C2D4',
    sunColor: '#FFF0A8',
    sunGlow: '#F8DF94',
    sunX: 745,
    sunY: 74,
    ink: '#203545',
    subInk: '#344B5A',
    pillBg: 'rgba(255, 252, 248, 0.76)',
    pillInk: '#343730',
    isNight: false,
  },
  afternoon: {
    top: '#7B98BD',
    mid: '#CFBED0',
    horizon: '#F4DFBF',
    hillFar: '#869A87',
    hillNear: '#557B59',
    lakeTop: '#EBE1CD',
    lakeBot: '#A8B6BC',
    sunColor: '#FFE394',
    sunGlow: '#F5C97B',
    sunX: 985,
    sunY: 96,
    ink: '#203242',
    subInk: '#3C4652',
    pillBg: 'rgba(255, 250, 243, 0.76)',
    pillInk: '#3A352F',
    isNight: false,
  },
  night: {
    top: '#181E38',
    mid: '#2C335C',
    horizon: '#474A75',
    hillFar: '#324447',
    hillNear: '#21332B',
    lakeTop: '#363C66',
    lakeBot: '#212945',
    sunColor: '#F6F0D8',
    sunGlow: '#CBD3F0',
    sunX: 920,
    sunY: 72,
    ink: '#F4EFE4',
    subInk: '#D1D2E2',
    pillBg: 'rgba(30, 35, 62, 0.65)',
    pillInk: '#F0ECE3',
    isNight: true,
  },
};

const TIME_BUTTONS: { id: TimeOfDay; label: string; icon: React.FC<{ size?: number }> }[] = [
  { id: 'dawn', label: 'Dawn', icon: Sunrise },
  { id: 'morning', label: 'Morning', icon: Sun },
  { id: 'afternoon', label: 'Afternoon', icon: Sunset },
  { id: 'night', label: 'Night', icon: Moon },
];

export const HeroLandscapeBanner: React.FC = () => {
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const settings = useMeadowStore((s) => s.settings);
  const updateSettings = useMeadowStore((s) => s.updateSettings);
  const toggleHabitComplete = useMeadowStore((s) => s.toggleHabitComplete);

  const todayKey = toDateKey();
  const { greeting, period } = getDisplayGreeting(settings.timeOfDayOverride);
  const sky = SKY_STYLES[period];

  const completedToday = habits.filter((h) => habitLogs[todayKey]?.[h.id]?.completed).length;
  const globalStreak = useMemo(
    () => computeGlobalStreak(habits, habitLogs),
    [habits, habitLogs]
  );
  const xpToday = useMemo(
    () => computeTodayXp(habits, habitLogs, todayKey),
    [habits, habitLogs, todayKey]
  );

  // Distribute meadow flowers deterministically across the panoramic hills
  const meadowPositions = useMemo(() => {
    const slots = [
      { x: 112, y: 266, scale: 0.72 },
      { x: 192, y: 238, scale: 0.94 },
      { x: 276, y: 256, scale: 1.05 },
      { x: 356, y: 244, scale: 0.92 },
      { x: 432, y: 268, scale: 0.78 },
      { x: 516, y: 260, scale: 0.85 },
      { x: 598, y: 242, scale: 1.02 },
      { x: 676, y: 256, scale: 0.92 },
      { x: 752, y: 268, scale: 0.76 },
      { x: 836, y: 250, scale: 0.84 },
      { x: 924, y: 264, scale: 0.72 },
      { x: 1004, y: 252, scale: 0.78 },
      { x: 1072, y: 266, scale: 0.68 },
      { x: 1138, y: 258, scale: 0.74 },
    ];
    return habits.slice(0, 14).map((h, i) => ({
      habit: h,
      slot: slots[i % slots.length],
      bloomed: !!habitLogs[todayKey]?.[h.id]?.completed,
    }));
  }, [habits, habitLogs, todayKey]);

  const pinesLeft = [86, 114, 144, 174, 210, 240, 272];
  const pinesRight = [862, 898, 994, 1028, 1094, 1126, 1160];

  return (
    <section
      className="relative w-full rounded-[26px] overflow-hidden border border-[var(--border-soft)] shadow-[var(--shadow-card)] select-none"
      aria-label="Daily greeting and living meadow"
    >
      {/* Animated Sky + Landscape SVG */}
      <div className="relative h-[260px] sm:h-[296px] lg:h-[312px] w-full">
        <svg
          viewBox="0 0 1200 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="meadow-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sky.top} />
              <stop offset="55%" stopColor={sky.mid} />
              <stop offset="100%" stopColor={sky.horizon} />
            </linearGradient>
            <linearGradient id="meadow-lake" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sky.lakeTop} />
              <stop offset="100%" stopColor={sky.lakeBot} />
            </linearGradient>
            <radialGradient id="sun-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={sky.sunGlow} stopOpacity={sky.isNight ? 0.55 : 0.72} />
              <stop offset="45%" stopColor={sky.sunGlow} stopOpacity={0.22} />
              <stop offset="100%" stopColor={sky.sunGlow} stopOpacity={0} />
            </radialGradient>
            <linearGradient id="hill-near-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sky.hillFar} />
              <stop offset="100%" stopColor={sky.hillNear} />
            </linearGradient>
          </defs>

          {/* Sky backdrop */}
          <rect width="1200" height="300" fill="url(#meadow-sky)" />

          {/* Night stars */}
          {sky.isNight &&
            [
              [120, 48, 1.5], [260, 32, 1.1], [410, 62, 1.4], [520, 28, 1.8],
              [650, 56, 1.2], [740, 36, 1.6], [820, 82, 1.1], [1040, 42, 1.5],
              [1120, 74, 1.2], [580, 96, 1.1], [340, 92, 1.2], [980, 118, 1.0],
            ].map(([cx, cy, r], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill="#FFF8DF"
                className="animate-twinkle"
                style={{ animationDelay: `${i * 0.35}s` }}
              />
            ))}

          {/* Radiant sun / moon with rays */}
          <motion.g
            animate={{ x: sky.sunX, y: sky.sunY }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            initial={false}
          >
            <circle cx={0} cy={0} r="96" fill="url(#sun-halo)" />
            {!sky.isNight && (
              <g opacity="0.22">
                {Array.from({ length: 16 }).map((_, i) => (
                  <polygon
                    key={i}
                    points="-7,0 7,0 24,-185 -24,-185"
                    fill="#FFF7C8"
                    transform={`rotate(${i * 22.5})`}
                  />
                ))}
              </g>
            )}
            {sky.isNight ? (
              <path
                d="M -6 -24 A 24 24 0 1 0 22 10 A 19 19 0 1 1 -6 -24 Z"
                fill={sky.sunColor}
              />
            ) : (
              <circle cx={0} cy={0} r={31} fill={sky.sunColor} />
            )}
          </motion.g>

          {/* Soft drifting clouds */}
          <g className="animate-drift-cloud" opacity={sky.isNight ? 0.16 : 0.85}>
            <path
              d="M525 112 C525 99 540 94 550 100 C556 84 584 82 595 96 C608 93 622 101 621 114 L525 114 Z"
              fill={sky.isNight ? '#8E97C2' : '#F8FAFC'}
            />
            <path
              d="M1110 132 C1110 120 1124 114 1134 120 C1142 106 1168 106 1178 122 L1200 122 L1200 134 Z"
              fill={sky.isNight ? '#8E97C2' : '#F8FAFC'}
            />
            <path
              d="M0 126 C18 110 48 112 58 124 C74 118 88 126 90 136 L0 136 Z"
              fill={sky.isNight ? '#8E97C2' : '#F8FAFC'}
              opacity="0.7"
            />
          </g>

          {/* Tiny distant birds */}
          {!sky.isNight && (
            <g stroke="#3E5863" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.55">
              <path d="M792 78 q4 -4 8 0 q4 -4 8 0" />
              <path d="M812 90 q3 -3 6 0 q3 -3 6 0" />
              <path d="M830 74 q3 -3 6 0 q3 -3 6 0" />
            </g>
          )}

          {/* Hot air balloon floating gently */}
          <g transform="translate(684, 58)">
            <g className="animate-float-slow">
              <line x1="-6" y1="30" x2="-4" y2="39" stroke="#6F513B" strokeWidth="1" />
              <line x1="6" y1="30" x2="4" y2="39" stroke="#6F513B" strokeWidth="1" />
              <rect x="-5" y="39" width="10" height="7" rx="1.5" fill="#7D5436" />
              <ellipse cx="0" cy="11" rx="16" ry="20" fill="#F2EAD8" />
              <path d="M-8 -7 C-14 4 -12 20 -5 30 L-1 30 C-5 19 -6 5 -3 -8 Z" fill="#C96F56" />
              <path d="M8 -7 C14 4 12 20 5 30 L1 30 C5 19 6 5 3 -8 Z" fill="#5A8C89" />
              <path d="M-15.5 7 L15.5 7 L15 12 L-15 12 Z" fill="#DFC07A" opacity="0.65" />
            </g>
          </g>

          {/* Distant rolling ridge */}
          <path
            d="M0 176 Q280 144 540 166 Q760 184 960 178 Q1090 172 1200 184 L1200 225 L0 225 Z"
            fill={sky.hillFar}
            fillOpacity="0.62"
          />

          {/* Calm lake / sea */}
          <rect x="0" y="184" width="1200" height="68" fill="url(#meadow-lake)" />
          {/* Sun shimmer on water */}
          <g opacity={sky.isNight ? 0.35 : 0.48}>
            {[194, 202, 211, 222].map((y, idx) => (
              <rect
                key={y}
                x={sky.sunX - 48 + idx * 8}
                y={y}
                width={96 - idx * 16}
                height={2.5}
                rx={2}
                fill={sky.isNight ? '#DFE5FF' : '#FFF8D6'}
              />
            ))}
          </g>

          {/* Tiny sailboat */}
          <g transform="translate(514, 208)">
            <path d="M-12 0 L12 0 L8 5 L-9 5 Z" fill="#7D5841" />
            <path d="M0 -1 L0 -18 L10 -3 Z" fill="#FBF7EF" />
            <path d="M-1 -1 L-1 -13 L-8 -2 Z" fill="#EDE4D4" />
          </g>

          {/* Pine tree silhouettes */}
          <g fill={sky.isNight ? '#283F36' : '#7BA682'}>
            {pinesLeft.map((x, i) => {
              const h = 26 + (i % 3) * 9;
              return (
                <polygon key={`pl-${x}`} points={`${x},${196 - h} ${x - 12},198 ${x + 12},198`} />
              );
            })}
            {pinesRight.map((x, i) => {
              const h = 24 + (i % 3) * 10;
              return (
                <polygon key={`pr-${x}`} points={`${x},${206 - h} ${x - 13},210 ${x + 13},210`} />
              );
            })}
          </g>

          {/* Red-roof cozy cottage on right hill */}
          <g transform="translate(946, 174)">
            <rect x="11" y="-12" width="5" height="12" fill="#8D5848" />
            {/* Chimney puff */}
            <circle cx="15" cy="-19" r="3" fill="#FFFDF8" opacity="0.65" />
            <circle cx="20" cy="-24" r="2.2" fill="#FFFDF8" opacity="0.45" />
            <rect x="-14" y="0" width="32" height="22" rx="1" fill="#F7EFE2" />
            <polygon points="-19,2 2,-13 23,2" fill="#B55A48" />
            <rect x="-3" y="9" width="8" height="13" rx="1" fill="#7B5035" />
            <rect x="-10" y="6" width="5" height="5" rx="0.8" fill={sky.isNight ? '#F8CE7A' : '#85AAC2'} />
            <rect x="7" y="6" width="5" height="5" rx="0.8" fill={sky.isNight ? '#F8CE7A' : '#85AAC2'} />
          </g>

          {/* Foreground meadow hills */}
          <path
            d="M0 198 Q260 182 540 218 Q840 250 1200 198 L1200 300 L0 300 Z"
            fill={sky.hillFar}
            fillOpacity="0.88"
          />
          <path
            d="M0 228 Q340 206 660 238 Q940 264 1200 226 L1200 300 L0 300 Z"
            fill="url(#hill-near-grad)"
          />

          {/* Subtle grass tufts */}
          <g stroke={sky.isNight ? '#355040' : '#85AF80'} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.55">
            {[150, 240, 390, 480, 620, 720, 820, 910, 1040, 1130].map((gx, idx) => (
              <path
                key={gx}
                d={`M${gx} ${266 + (idx % 3) * 8} l-4 -9 M${gx} ${266 + (idx % 3) * 8} l1 -11 M${gx} ${266 + (idx % 3) * 8} l5 -8`}
              />
            ))}
          </g>

          {/* Fireflies at night */}
          {sky.isNight &&
            [
              [180, 232], [320, 224], [470, 244], [610, 220], [780, 238], [920, 212], [1050, 234],
            ].map(([fx, fy], i) => (
              <circle
                key={i}
                cx={fx}
                cy={fy}
                r="2.4"
                fill="#FFE484"
                className="animate-twinkle"
                style={{ animationDelay: `${i * 0.45}s` }}
              />
            ))}
        </svg>

        {/* Interactive Living Habit Flowers overlaid across the meadow */}
        <div className="absolute inset-0 pointer-events-none">
          {meadowPositions.map(({ habit, slot, bloomed }, idx) => (
            <button
              key={habit.id}
              type="button"
              onClick={() => toggleHabitComplete(habit.id, todayKey)}
              title={`${habit.name} — ${bloomed ? 'In bloom! Click to undo' : 'Click to bloom'}`}
              style={{
                left: `${(slot.x / 1200) * 100}%`,
                top: `${(slot.y / 300) * 100}%`,
                transform: `translate(-50%, -95%) scale(${slot.scale})`,
              }}
              className="pointer-events-auto absolute group focus:outline-none hover:scale-110 transition-transform"
            >
              <div className="animate-sway" style={{ animationDelay: `${idx * 0.4}s` }}>
                <BotanicalFlower
                  variant={habit.flowerVariant}
                  color={habit.flowerColor}
                  bloomed={bloomed}
                  size={52}
                />
              </div>
              <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#2f2820]/85 px-2.5 py-0.5 text-[11px] font-medium text-[#FAF6EF] shadow-sm">
                {habit.name}
              </span>
            </button>
          ))}
        </div>

        {/* Greeting Typography Overlay */}
        <div className="relative z-20 flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-6 sm:p-8">
          <div>
            <h1
              className="font-display text-[44px] sm:text-[56px] lg:text-[62px] leading-[0.98] font-normal tracking-tight"
              style={{ color: sky.ink }}
            >
              {greeting}, {settings.displayName || 'Friend'}
            </h1>
            <p
              className="mt-2.5 text-sm sm:text-[15px] font-medium"
              style={{ color: sky.subInk }}
            >
              {formatReadableDate(todayKey)}.{' '}
              {habits.length === 0 ? (
                <span>Ready to plant your first habit.</span>
              ) : (
                <span className="tabular-nums">
                  {completedToday} of {habits.length} in bloom.
                </span>
              )}
            </p>
          </div>

          {/* Right Stats Pills & Atmosphere Switcher */}
          <div className="flex flex-col items-start sm:items-end gap-2.5 shrink-0">
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold backdrop-blur-md border border-white/40 shadow-sm tabular-nums"
                style={{ backgroundColor: sky.pillBg, color: sky.pillInk }}
              >
                <Flame size={14} className="text-[#C8744A]" />
                <span>{globalStreak} days</span>
              </div>
              <div
                className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold backdrop-blur-md border border-white/40 shadow-sm tabular-nums"
                style={{ backgroundColor: sky.pillBg, color: sky.pillInk }}
              >
                <Zap size={14} className="text-[#8C623F]" />
                <span>{xpToday} XP today</span>
              </div>
            </div>

            {/* 4-icon time of day switcher */}
            <div
              className="inline-flex items-center gap-0.5 rounded-full p-1 backdrop-blur-md border border-white/45 shadow-sm"
              style={{ backgroundColor: sky.pillBg }}
              role="group"
              aria-label="Preview time of day atmosphere"
            >
              {TIME_BUTTONS.map(({ id, label, icon: Icon }) => {
                const isActive = period === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      updateSettings({
                        timeOfDayOverride: settings.timeOfDayOverride === id ? 'auto' : id,
                      })
                    }
                    title={
                      settings.timeOfDayOverride === id
                        ? `${label} (click to return to live local time)`
                        : `Preview ${label}`
                    }
                    aria-label={`Set atmosphere to ${label}`}
                    className={`relative h-7 w-7 rounded-full flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-white text-[#343730] shadow-sm'
                        : sky.isNight
                          ? 'text-[#CFCFE0] hover:text-white'
                          : 'text-[#54524C] hover:text-[#232520]'
                    }`}
                  >
                    <Icon size={14} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
