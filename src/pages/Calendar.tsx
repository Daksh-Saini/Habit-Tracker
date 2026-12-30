import React, { useMemo, useState } from 'react';
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from 'date-fns';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { useMeadowStore } from '../store/useMeadowStore';
import type { CalendarEvent } from '../types';
import { formatTimeDisplay, getWeekDates, timeToMinutes, toDateKey } from '../utils/date';

type CalView = 'month' | 'week' | 'day' | 'plan';

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7am..9pm
const HOUR_H = 54;

interface CalendarPageProps {
  onAddEvent: (defaultDate?: string) => void;
  onEditEvent: (ev: CalendarEvent) => void;
}

export const CalendarPage: React.FC<CalendarPageProps> = ({
  onAddEvent,
  onEditEvent,
}) => {
  const events = useMeadowStore((s) => s.events);
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const settings = useMeadowStore((s) => s.settings);
  const toggleEventComplete = useMeadowStore((s) => s.toggleEventComplete);
  const deleteEvent = useMeadowStore((s) => s.deleteEvent);

  const [view, setView] = useState<CalView>('week');
  const [anchor, setAnchor] = useState(new Date());

  const todayKey = toDateKey();
  const weekDates = useMemo(
    () => getWeekDates(anchor, settings.weekStart),
    [anchor, settings.weekStart]
  );

  const headerTitle = useMemo(() => {
    if (view === 'month') return format(anchor, 'MMMM yyyy');
    if (view === 'day') return format(anchor, 'EEEE d MMM');
    const first = weekDates[0];
    const last = weekDates[6];
    return `${format(first, 'd MMM')} – ${format(last, 'd MMM')}`;
  }, [view, anchor, weekDates]);

  const navigate = (dir: -1 | 1) => {
    if (view === 'month') setAnchor((d) => (dir === 1 ? addMonths(d, 1) : subMonths(d, 1)));
    else if (view === 'day') setAnchor((d) => (dir === 1 ? addDays(d, 1) : subDays(d, 1)));
    else setAnchor((d) => (dir === 1 ? addWeeks(d, 1) : subWeeks(d, 1)));
  };

  const monthCells = useMemo(() => {
    const start = startOfWeek(startOfMonth(anchor), { weekStartsOn: settings.weekStart === 'monday' ? 1 : 0 });
    const end = endOfWeek(endOfMonth(anchor), { weekStartsOn: settings.weekStart === 'monday' ? 1 : 0 });
    const days: Date[] = [];
    let c = start;
    while (c <= end) {
      days.push(c);
      c = addDays(c, 1);
    }
    return days;
  }, [anchor, settings.weekStart]);

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNowLine = nowMinutes >= 7 * 60 && nowMinutes <= 21 * 60;
  const nowTopPx = ((nowMinutes - 7 * 60) / 60) * HOUR_H;

  return (
    <div className="space-y-5 pb-6">
      {/* Top Toolbar matching reference t_12.5.png */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <h1 className="font-display text-[44px] sm:text-[52px] leading-none text-[var(--text-primary)]">
          {headerTitle}
        </h1>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* < Today > */}
          <div className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] p-1 shadow-sm">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Previous period"
              className="h-8 w-8 rounded-full hover:bg-[var(--bg-card-muted)] flex items-center justify-center"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => setAnchor(new Date())}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-full hover:bg-[var(--bg-card-muted)]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => navigate(1)}
              aria-label="Next period"
              className="h-8 w-8 rounded-full hover:bg-[var(--bg-card-muted)] flex items-center justify-center"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          {/* Month | Week | Day | Plan */}
          <div className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] p-1 shadow-sm">
            {(['month', 'week', 'day', 'plan'] as CalView[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
                  view === v
                    ? 'bg-[var(--bg-card-muted)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onAddEvent(toDateKey(anchor))}
            className="rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] px-4 py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={15} />
            <span>Event</span>
          </button>
        </div>
      </div>

      {/* WEEK VIEW matching reference t_12.5.png */}
      {view === 'week' && (
        <section className="meadow-card overflow-x-auto">
          <div className="min-w-[820px]">
            {/* Day Column Headers with Habit Bloom Dots */}
            <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-[var(--border-soft)] pt-4 pb-3 px-2">
              <div />
              {weekDates.map((d) => {
                const key = toDateKey(d);
                const isToday = key === todayKey;
                const dayLog = habitLogs[key] || {};
                const dots = habits.slice(0, 6).map((h) => ({
                  id: h.id,
                  done: !!dayLog[h.id]?.completed,
                  color: h.flowerColor,
                }));
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setAnchor(d);
                      setView('day');
                    }}
                    className="flex flex-col items-center gap-1 hover:opacity-80"
                  >
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      {format(d, 'EEE')}
                    </span>
                    <span
                      className={`h-9 w-9 rounded-full flex items-center justify-center font-display text-[24px] leading-none tabular-nums ${
                        isToday ? 'bg-[var(--accent-walnut)] text-[#FCF9F4]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {format(d, 'd')}
                    </span>
                    <div className="flex items-center gap-1 mt-0.5">
                      {dots.map((dot) => (
                        <span
                          key={dot.id}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: dot.done ? dot.color : 'rgba(120,100,76,0.16)',
                          }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* All-day Strip */}
            <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-[var(--border-soft)] py-2 px-2 items-center min-h-[38px]">
              <span className="text-[11px] text-[var(--text-muted)] text-right pr-3">all day</span>
              {weekDates.map((d) => {
                const key = toDateKey(d);
                const allDays = events.filter((e) => e.date === key && e.allDay);
                return (
                  <div key={key} className="px-1 flex flex-col gap-1">
                    {allDays.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => onEditEvent(e)}
                        style={{ backgroundColor: e.color }}
                        className="rounded-lg px-2 py-1 text-[11px] font-semibold text-white text-left truncate shadow-xs hover:brightness-95"
                      >
                        {e.title}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Time Grid */}
            <div className="grid grid-cols-[64px_repeat(7,1fr)] relative px-2 pb-4">
              {/* Hour labels */}
              <div>
                {HOURS.map((h) => (
                  <div
                    key={h}
                    style={{ height: HOUR_H }}
                    className="pr-3 pt-1 text-right text-[11px] text-[var(--text-muted)] tabular-nums"
                  >
                    {settings.timeFormat === '24h'
                      ? `${String(h).padStart(2, '0')}:00`
                      : `${h % 12 === 0 ? 12 : h % 12} ${h >= 12 ? 'pm' : 'am'}`}
                  </div>
                ))}
              </div>

              {/* Day Columns */}
              {weekDates.map((d) => {
                const key = toDateKey(d);
                const isToday = key === todayKey;
                const dayEvents = events.filter((e) => e.date === key && !e.allDay);
                return (
                  <div
                    key={key}
                    className="relative border-l border-[var(--border-soft)]"
                    style={{ height: HOURS.length * HOUR_H }}
                  >
                    {HOURS.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => onAddEvent(key)}
                        style={{ height: HOUR_H }}
                        aria-label={`Add event on ${key} at ${h}:00`}
                        className="w-full border-b border-[var(--border-soft)]/70 hover:bg-[var(--accent-walnut-soft)]/25 transition-colors block"
                      />
                    ))}

                    {/* Current Time Brown Hairline */}
                    {isToday && showNowLine && (
                      <div
                        className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
                        style={{ top: nowTopPx }}
                      >
                        <span className="-ml-1.5 h-3 w-3 rounded-full bg-[var(--accent-walnut)]" />
                        <div className="flex-1 h-[1.5px] bg-[var(--accent-walnut)]" />
                      </div>
                    )}

                    {/* Events */}
                    {dayEvents.map((e) => {
                      const sM = timeToMinutes(e.startTime);
                      const eM = Math.max(sM + 25, timeToMinutes(e.endTime));
                      const top = Math.max(0, ((sM - 7 * 60) / 60) * HOUR_H);
                      const height = Math.max(24, ((eM - sM) / 60) * HOUR_H - 4);
                      return (
                        <button
                          key={e.id}
                          type="button"
                          onClick={(evt) => {
                            evt.stopPropagation();
                            onEditEvent(e);
                          }}
                          style={{
                            top,
                            height,
                            backgroundColor: e.isReminder ? 'transparent' : e.color,
                          }}
                          className={`absolute left-1 right-1 z-10 rounded-[11px] px-2.5 py-1.5 text-left overflow-hidden transition-transform hover:scale-[1.01] ${
                            e.isReminder
                              ? 'border border-dashed border-[var(--border-medium)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                              : 'text-white shadow-xs'
                          } ${e.completed ? 'opacity-55' : ''}`}
                        >
                          <div className={`text-[11.5px] font-semibold leading-tight truncate ${e.completed ? 'line-through' : ''}`}>
                            {e.title}
                          </div>
                          {height >= 42 && (
                            <div className={`text-[10px] mt-0.5 tabular-nums ${e.isReminder ? 'text-[var(--text-muted)]' : 'text-white/85'}`}>
                              {formatTimeDisplay(e.startTime, settings.timeFormat)} – {formatTimeDisplay(e.endTime, settings.timeFormat)}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* MONTH VIEW */}
      {view === 'month' && (
        <section className="meadow-card p-4 sm:p-5">
          <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {weekDates.map((d) => (
              <div key={d.toISOString()}>{format(d, 'EEE')}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {monthCells.map((d) => {
              const key = toDateKey(d);
              const inMonth = isSameMonth(d, anchor);
              const isToday = key === todayKey;
              const cellEvents = events.filter((e) => e.date === key);
              return (
                <div
                  key={key}
                  onClick={() => onAddEvent(key)}
                  className={`min-h-[86px] sm:min-h-[104px] rounded-2xl border p-2 cursor-pointer transition-colors ${
                    isToday
                      ? 'border-[var(--accent-walnut)] bg-[var(--accent-walnut-soft)]/35'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card-alt)]/55 hover:bg-[var(--bg-card-muted)]'
                  } ${!inMonth ? 'opacity-45' : ''}`}
                >
                  <div className={`text-xs font-semibold tabular-nums mb-1 ${isToday ? 'text-[var(--accent-walnut)]' : ''}`}>
                    {format(d, 'd')}
                  </div>
                  <div className="space-y-1">
                    {cellEvents.slice(0, 3).map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditEvent(ev);
                        }}
                        style={{ backgroundColor: ev.color }}
                        className="w-full rounded-md px-1.5 py-0.5 text-[10px] font-medium text-white text-left truncate block"
                      >
                        {ev.title}
                      </button>
                    ))}
                    {cellEvents.length > 3 && (
                      <div className="text-[10px] text-[var(--text-muted)]">+{cellEvents.length - 3} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* DAY VIEW */}
      {view === 'day' && (
        <section className="meadow-card p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl">{format(anchor, 'EEEE, d MMMM')}</h2>
            <button
              type="button"
              onClick={() => onAddEvent(toDateKey(anchor))}
              className="rounded-full bg-[var(--bg-card-muted)] px-3.5 py-1.5 text-xs font-medium inline-flex items-center gap-1"
            >
              <Plus size={13} /> Add event
            </button>
          </div>
          {events.filter((e) => e.date === toDateKey(anchor)).length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--text-muted)]">
              Clear horizon — nothing scheduled on this day.
            </p>
          ) : (
            <div className="space-y-2.5">
              {events
                .filter((e) => e.date === toDateKey(anchor))
                .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
                .map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card-alt)] p-4"
                  >
                    <button
                      type="button"
                      onClick={() => toggleEventComplete(ev.id)}
                      className="h-6 w-6 rounded-full border-2 flex items-center justify-center shrink-0"
                      style={{
                        borderColor: ev.color,
                        backgroundColor: ev.completed ? ev.color : 'transparent',
                        color: '#FFF',
                      }}
                    >
                      {ev.completed && <Check size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditEvent(ev)}
                      className="flex-1 text-left"
                    >
                      <div className={`text-sm font-semibold ${ev.completed ? 'line-through opacity-55' : ''}`}>
                        {ev.title}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] tabular-nums mt-0.5">
                        {ev.allDay
                          ? 'All day'
                          : `${formatTimeDisplay(ev.startTime, settings.timeFormat)} – ${formatTimeDisplay(ev.endTime, settings.timeFormat)}`}
                        {ev.description ? ` · ${ev.description}` : ''}
                      </div>
                    </button>
                    <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: ev.color }} />
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      title={`Delete ${ev.title}`}
                      aria-label={`Delete ${ev.title}`}
                      className="h-7 w-7 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[#B24E4E] hover:bg-[#F9EAEA] transition-colors shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
            </div>
          )}
        </section>
      )}

      {/* PLAN (AGENDA) VIEW */}
      {view === 'plan' && (
        <section className="space-y-3">
          {weekDates.map((d) => {
            const key = toDateKey(d);
            const items = events
              .filter((e) => e.date === key)
              .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
            return (
              <div key={key} className="meadow-card p-4 sm:p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-2xl">{format(d, 'EEEE')}</span>
                    <span className="text-xs text-[var(--text-muted)]">{format(d, 'd MMM')}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddEvent(key)}
                    className="text-xs font-medium text-[var(--accent-walnut)] hover:underline"
                  >
                    + Add
                  </button>
                </div>
                {items.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No events scheduled.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {items.map((ev) => (
                      <div
                        key={ev.id}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-card-alt)] border border-[var(--border-soft)] pl-3.5 pr-1.5 py-1 text-xs hover:bg-[var(--bg-card-muted)]"
                      >
                        <button
                          type="button"
                          onClick={() => onEditEvent(ev)}
                          className="inline-flex items-center gap-2 py-0.5"
                        >
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ev.color }} />
                          <span className="font-medium">{ev.title}</span>
                          <span className="text-[var(--text-muted)] tabular-nums">
                            {ev.allDay ? 'All day' : formatTimeDisplay(ev.startTime, settings.timeFormat)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEvent(ev.id)}
                          title={`Delete ${ev.title}`}
                          aria-label={`Delete ${ev.title}`}
                          className="h-5 w-5 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[#B24E4E] hover:bg-[#F9EAEA] transition-colors"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
