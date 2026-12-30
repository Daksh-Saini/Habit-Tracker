import React from 'react';
import { Plus } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { CalendarEvent } from '../../types';
import { formatTimeDisplay, timeToMinutes, toDateKey } from '../../utils/date';

interface TodayScheduleWidgetProps {
  onAddEvent: () => void;
  onSelectEvent: (ev: CalendarEvent) => void;
}

export const TodayScheduleWidget: React.FC<TodayScheduleWidgetProps> = ({
  onAddEvent,
  onSelectEvent,
}) => {
  const events = useMeadowStore((s) => s.events);
  const settings = useMeadowStore((s) => s.settings);
  const setRoute = useMeadowStore((s) => s.setRoute);

  const todayKey = toDateKey();
  const todaysEvents = events
    .filter((e) => e.date === todayKey && !e.allDay)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  // Horizontal range 06:00 (360) -> 22:00 (1320)
  const MIN_M = 6 * 60;
  const MAX_M = 22 * 60;
  const toXPct = (mins: number) => Math.max(8, Math.min(84, ((mins - MIN_M) / (MAX_M - MIN_M)) * 100));

  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const sunXPct = Math.max(10, Math.min(88, ((nowMins - MIN_M) / (MAX_M - MIN_M)) * 100));
  // Parabolic sun arc y%
  const arcT = (sunXPct - 50) / 50; // -1..1
  const sunYPct = 22 + arcT * arcT * 38;

  const nextEvent = todaysEvents.find((e) => !e.completed && timeToMinutes(e.startTime) >= nowMins) || todaysEvents[0];
  const freeLabel = nextEvent
    ? `Next: ${formatTimeDisplay(nextEvent.startTime, settings.timeFormat)}`
    : 'Wide open day';

  // Distribute up to 5 event pills across clean non-overlapping columns & alternating vertical lanes
  const plotted = todaysEvents.slice(0, 5).map((ev, idx, arr) => {
    const startM = timeToMinutes(ev.startTime);
    const naturalX = toXPct(startM);
    const count = arr.length;
    const minSlot = count > 1 ? 4 + (idx / (count - 1)) * 68 : naturalX;
    const x = Math.min(73, Math.max(3, idx === 0 ? Math.min(naturalX, 12) : Math.max(naturalX - 4, minSlot)));
    const lanes = [18, 56, 20, 58, 18];
    const rowTop = lanes[idx % lanes.length];
    return { ev, x, rowTop };
  });

  return (
    <section className="relative rounded-[26px] overflow-hidden border border-[var(--border-soft)] shadow-[var(--shadow-card)] min-h-[268px] flex flex-col justify-between">
      {/* Dawn-to-Night Panoramic Gradient Sky */}
      <svg
        viewBox="0 0 800 280"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="day-arc-sky" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94B5CE" />
            <stop offset="28%" stopColor="#BFD9E8" />
            <stop offset="48%" stopColor="#EAE6D6" />
            <stop offset="68%" stopColor="#B8A9C7" />
            <stop offset="85%" stopColor="#3B3E6B" />
            <stop offset="100%" stopColor="#1B1F42" />
          </linearGradient>
          <linearGradient id="day-arc-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="72%" stopColor="#EFECE2" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#4F7953" stopOpacity="0.18" />
          </linearGradient>
          <radialGradient id="arc-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5BE" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FFE082" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFE082" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="800" height="280" fill="url(#day-arc-sky)" />
        <rect width="800" height="280" fill="url(#day-arc-fade)" />

        {/* Night stars on the right side */}
        {[[650, 32], [690, 56], [730, 26], [762, 68], [712, 92], [774, 118], [674, 112]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 1.5 : 1.1} fill="#FFF7DC" opacity="0.72" />
        ))}

        {/* Dotted parabolic sun path */}
        <path
          d="M 40 165 Q 350 28 760 170"
          fill="none"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="1.6"
          strokeDasharray="3 7"
        />

        {/* Subtle rolling hills base */}
        <path
          d="M0 228 Q180 202 360 226 Q560 250 800 224 L800 280 L0 280 Z"
          fill="#639268"
          fillOpacity="0.62"
        />
        <path
          d="M0 244 Q240 226 490 248 Q670 264 800 246 L800 280 L0 280 Z"
          fill="#3E6E47"
          fillOpacity="0.72"
        />
      </svg>

      {/* Current-time hairline & glowing sun orb */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/75"
        style={{ left: `${sunXPct}%` }}
      >
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 h-11 w-11 rounded-full flex items-center justify-center"
          style={{
            top: `${sunYPct}%`,
            background: 'radial-gradient(circle, rgba(255,244,180,0.9) 0%, rgba(255,220,115,0.28) 55%, rgba(255,220,115,0) 72%)',
          }}
        >
          <span className="h-4 w-4 rounded-full bg-[#FFF09C] shadow-[0_0_16px_rgba(255,235,130,0.95)]" />
        </div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-start justify-between p-5 sm:p-6 pb-2">
        <div>
          <h2 className="font-display text-[32px] leading-none text-[#1E3240]">
            Today&apos;s schedule
          </h2>
          <p className="mt-1 text-[13px] font-medium text-[#2F4656]">{freeLabel}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRoute('calendar')}
            className="h-9 rounded-full bg-[#1F2235]/80 hover:bg-[#1F2235] text-white px-4 text-xs font-medium backdrop-blur-sm transition-colors"
          >
            Open day
          </button>
          <button
            type="button"
            onClick={onAddEvent}
            aria-label="Add calendar event"
            className="h-9 w-9 rounded-full bg-white text-[#232836] flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Event Pills plotted along the day arc */}
      <div className="relative z-10 flex-1 min-h-[146px] px-4">
        {plotted.map(({ ev, x, rowTop }) => (
          <button
            key={ev.id}
            type="button"
            onClick={() => onSelectEvent(ev)}
            style={{
              left: `${x}%`,
              top: `${rowTop}%`,
            }}
            className="absolute max-w-[150px] text-left rounded-[14px] bg-white/95 hover:bg-white shadow-[0_6px_18px_-6px_rgba(32,36,52,0.28)] border border-white/80 px-3 py-2 transition-transform hover:-translate-y-0.5 hover:z-20"
          >
            <div className="flex items-center gap-1.5">
              {ev.isReminder && (
                <span className="h-3 w-3 rounded-full border-2 border-[#7C6854] shrink-0" />
              )}
              <span
                className={`text-[12.5px] font-semibold text-[#2B3038] truncate ${
                  ev.completed ? 'line-through opacity-55' : ''
                }`}
              >
                {ev.title}
              </span>
            </div>
            <div className="text-[11px] text-[#6B717A] tabular-nums mt-0.5">
              {formatTimeDisplay(ev.startTime, settings.timeFormat)}
            </div>
          </button>
        ))}

        {plotted.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              type="button"
              onClick={onAddEvent}
              className="rounded-full bg-white/85 px-4 py-2 text-xs font-medium text-[#2E3845] shadow-sm"
            >
              No events today — add one
            </button>
          </div>
        )}
      </div>

      {/* Bottom Time Ticks */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-14 pb-3 pt-1 text-[11px] font-semibold text-white/90 drop-shadow-sm tabular-nums">
        <span>{settings.timeFormat === '24h' ? '09:00' : '9 am'}</span>
        <span>Noon</span>
        <span>{settings.timeFormat === '24h' ? '15:00' : '3 pm'}</span>
        <span>{settings.timeFormat === '24h' ? '18:00' : '6 pm'}</span>
        <span>{settings.timeFormat === '24h' ? '21:00' : '9 pm'}</span>
      </div>
    </section>
  );
};
