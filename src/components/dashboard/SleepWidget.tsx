import React, { useRef, useState } from 'react';
import { subDays, format } from 'date-fns';
import { useMeadowStore } from '../../store/useMeadowStore';
import { toDateKey } from '../../utils/date';

const MIN_H = 3;
const MAX_H = 11;

export const SleepWidget: React.FC = () => {
  const sleepLogs = useMeadowStore((s) => s.sleepLogs);
  const setSleepHours = useMeadowStore((s) => s.setSleepHours);
  const settings = useMeadowStore((s) => s.settings);

  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState(false);

  const todayKey = toDateKey();
  const hours = sleepLogs[todayKey] ?? settings.sleepGoal;

  const quality =
    hours >= 7.5 ? 'Well rested ·' : hours >= 6 ? 'Steady night ·' : 'Rest gently ·';

  // Semicircular arc geometry: center (130, 148), radius 92
  const cx = 130;
  const cy = 148;
  const r = 92;
  const pct = Math.max(0, Math.min(1, (hours - MIN_H) / (MAX_H - MIN_H)));
  // Angle goes from Math.PI (left) to 0 (right)
  const angle = Math.PI * (1 - pct);
  const knobX = cx + r * Math.cos(angle);
  const knobY = cy - r * Math.sin(angle);

  const arcCirc = Math.PI * r;
  const dashOffset = arcCirc * (1 - pct);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 260;
    const y = ((clientY - rect.top) / rect.height) * 185;
    let theta = Math.atan2(cy - y, x - cx);
    if (theta < 0) theta = x < cx ? Math.PI : 0;
    const clampedTheta = Math.max(0, Math.min(Math.PI, theta));
    const ratio = 1 - clampedTheta / Math.PI;
    const nextHours = Math.round((MIN_H + ratio * (MAX_H - MIN_H)) * 2) / 2;
    setSleepHours(nextHours, todayKey);
  };

  // Last 7 days capsule bars
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const key = toDateKey(d);
    const val = sleepLogs[key] ?? 0;
    return { label: format(d, 'EEEEE'), val, key };
  });

  return (
    <section className="sleep-sky-card relative rounded-[26px] p-5 sm:p-6 text-[#F4F0FA] overflow-hidden flex flex-col justify-between">
      {/* Twinkling starfield */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 300 320" aria-hidden="true">
        {[
          [32, 46, 1.3], [78, 28, 1.1], [142, 34, 1.6], [218, 24, 1.2], [268, 52, 1.4],
          [54, 96, 1.1], [244, 108, 1.3], [88, 148, 0.9], [208, 152, 1.1], [26, 184, 1.2],
          [272, 198, 1.1], [186, 78, 1.0], [116, 62, 1.1], [242, 260, 1.0],
        ].map(([x, y, rad], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={rad}
            fill="#FFF7DF"
            className="animate-twinkle"
            style={{ animationDelay: `${i * 0.28}s` }}
          />
        ))}
      </svg>

      {/* Header */}
      <div className="relative z-10 flex items-baseline justify-between">
        <h2 className="font-display text-[32px] leading-none text-[#FAF6EF]">Sleep</h2>
        <span className="text-[12.5px] text-[#C8C7E8]">{quality}</span>
      </div>

      {/* Interactive Draggable Moon Arc */}
      <div className="relative z-10 flex flex-col items-center my-2">
        <svg
          ref={svgRef}
          viewBox="0 0 260 185"
          className="w-full max-w-[260px] touch-none select-none cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            updateFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          role="slider"
          aria-label="Sleep duration hours"
          aria-valuemin={MIN_H}
          aria-valuemax={MAX_H}
          aria-valuenow={hours}
        >
          <defs>
            <linearGradient id="sleep-arc-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8F8CE0" />
              <stop offset="100%" stopColor="#E4B5CE" />
            </linearGradient>
          </defs>

          {/* Subtle tick dots inside arc */}
          {Array.from({ length: 17 }).map((_, i) => {
            const t = Math.PI * (1 - i / 16);
            return (
              <circle
                key={i}
                cx={cx + (r - 16) * Math.cos(t)}
                cy={cy - (r - 16) * Math.sin(t)}
                r={i % 4 === 0 ? 1.6 : 1}
                fill="#A7A7D6"
                fillOpacity={0.45}
              />
            );
          })}

          {/* Track arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Progress arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="url(#sleep-arc-grad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={arcCirc}
            strokeDashoffset={dashOffset}
          />

          {/* Moon Draggable Handle */}
          <g transform={`translate(${knobX}, ${knobY})`}>
            <circle r="16" fill="#E8D8FF" fillOpacity="0.24" />
            <circle r="11" fill="#F8EFC8" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="4" cy="-3" r="8" fill="#5D598E" fillOpacity="0.82" />
          </g>

          {/* Center readout */}
          <text
            x={cx}
            y={122}
            textAnchor="middle"
            className="font-display tabular-nums"
            fill="#FAF6EF"
            fontSize="54"
          >
            {hours % 1 === 0 ? hours : hours.toFixed(1)}
            <tspan fontSize="24" dx="2">
              h
            </tspan>
          </text>
          <text
            x={cx}
            y={144}
            textAnchor="middle"
            fill="#BDBDE0"
            fontSize="12"
          >
            Drag the moon
          </text>
        </svg>
      </div>

      {/* 7-day Sleep History Capsule Bars */}
      <div className="relative z-10 flex items-end justify-between gap-2 pt-2 px-1">
        {last7.map((d) => {
          const fillPct = d.val > 0 ? Math.min(100, Math.round((d.val / 10) * 100)) : 8;
          const isToday = d.key === todayKey;
          return (
            <div key={d.key} className="flex flex-col items-center gap-1.5 flex-1">
              <div
                title={`${d.label}: ${d.val || 0}h`}
                className="relative w-3.5 h-11 rounded-full bg-white/10 overflow-hidden flex items-end"
              >
                <div
                  className="w-full rounded-full transition-all duration-500"
                  style={{
                    height: `${fillPct}%`,
                    background:
                      d.val > 0
                        ? 'linear-gradient(180deg, #C7B2E6 0%, #F4CEAA 100%)'
                        : 'rgba(255,255,255,0.14)',
                  }}
                />
              </div>
              <span
                className={`text-[10px] font-medium ${
                  isToday ? 'text-white' : 'text-[#A8A9CC]'
                }`}
              >
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
