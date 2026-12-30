import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Pause, Play, RotateCcw, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useMeadowStore } from '../store/useMeadowStore';
import { formatShortDate, toDateKey } from '../utils/date';

const PATTERNS = {
  '4-4-6': { label: 'Calming 4 · 4 · 6', inhale: 4, hold: 4, exhale: 6, holdAfter: 0 },
  '4-4-4-4': { label: 'Box 4 · 4 · 4 · 4', inhale: 4, hold: 4, exhale: 4, holdAfter: 4 },
  '4-7-8': { label: 'Restful 4 · 7 · 8', inhale: 4, hold: 7, exhale: 8, holdAfter: 0 },
};

type PatternKey = keyof typeof PATTERNS;

export const MindfulnessPage: React.FC = () => {
  const logs = useMeadowStore((s) => s.mindfulnessLogs);
  const recordSession = useMeadowStore((s) => s.recordMindfulnessSession);
  const deleteSession = useMeadowStore((s) => s.deleteMindfulnessSession);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const [patternKey, setPatternKey] = useState<PatternKey>('4-4-6');
  const [minutes, setMinutes] = useState(3);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [soundMode, setSoundMode] = useState<'off' | 'drone' | 'rain'>('off');

  const audioRef = useRef<AudioContext | null>(null);
  const pat = PATTERNS[patternKey];
  const cycleLen = pat.inhale + pat.hold + pat.exhale + pat.holdAfter;
  const totalSec = minutes * 60;

  const stopAudio = () => {
    audioRef.current?.close();
    audioRef.current = null;
  };

  const applySound = (mode: 'off' | 'drone' | 'rain') => {
    stopAudio();
    setSoundMode(mode);
    if (mode === 'off') return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = mode === 'drone' ? 0.04 : 0.025;
      gain.connect(ctx.destination);

      if (mode === 'drone') {
        [174, 261.6, 348].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.value = i === 0 ? 0.7 : 0.25;
          osc.connect(g);
          g.connect(gain);
          osc.start();
        });
      } else {
        // Soft filtered pink-ish rain noise
        const bufSize = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0;
        for (let i = 0; i < bufSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99 * b0 + white * 0.05;
          data[i] = b0 * 2.4;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 620;
        src.connect(filter);
        filter.connect(gain);
        src.start();
      }
      audioRef.current = ctx;
    } catch {
      setSoundMode('off');
    }
  };

  useEffect(() => () => stopAudio(), []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= totalSec) {
          setRunning(false);
          recordSession({
            date: toDateKey(),
            completedAt: new Date().toISOString(),
            durationSeconds: totalSec,
            cycles: Math.max(1, Math.floor(totalSec / cycleLen)),
            pattern: patternKey,
          });
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, totalSec, cycleLen, patternKey, recordSession]);

  const pos = elapsed % cycleLen;
  const phase =
    !running && elapsed === 0
      ? { label: 'Ready', sub: 'Tap play whenever you feel settled', scale: 1 }
      : pos < pat.inhale
        ? { label: 'Inhale', sub: `Breathe in slowly · ${pat.inhale - pos}s`, scale: 1.24 }
        : pos < pat.inhale + pat.hold
          ? { label: 'Hold', sub: `Rest at the top · ${pat.inhale + pat.hold - pos}s`, scale: 1.24 }
          : pos < pat.inhale + pat.hold + pat.exhale
            ? { label: 'Exhale', sub: `Release gently · ${pat.inhale + pat.hold + pat.exhale - pos}s`, scale: 0.78 }
            : { label: 'Hold', sub: `Pause softly · ${cycleLen - pos}s`, scale: 0.78 };

  const remaining = Math.max(0, totalSec - elapsed);
  const mm = Math.floor(remaining / 60);
  const ss = String(remaining % 60).padStart(2, '0');
  const totalMinsAll = Math.round(logs.reduce((s, l) => s + l.durationSeconds, 0) / 60);

  return (
    <div className="space-y-5 pb-6">
      <div className="pt-1">
        <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-muted)]">
          Breathing &amp; Stillness
        </p>
        <h1 className="font-display text-[48px] sm:text-[54px] leading-none mt-1">
          Mindfulness Sanctuary
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Slow your nervous system with a calm guided breath. Audio stays off until you choose to enable it.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Main Breathing Stage */}
        <section
          className="lg:col-span-8 rounded-[28px] border border-[var(--border-soft)] shadow-[var(--shadow-card)] p-6 sm:p-10 flex flex-col items-center justify-between min-h-[480px]"
          style={{
            background: 'linear-gradient(155deg, var(--card-breathe-from) 0%, var(--card-breathe-to) 100%)',
          }}
        >
          {/* Pattern + Sound Controls */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5 flex-wrap">
              {(Object.keys(PATTERNS) as PatternKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setElapsed(0);
                    setPatternKey(k);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    patternKey === k
                      ? 'bg-[#2E2720] text-[#FCF8F2]'
                      : 'bg-white/60 dark:bg-white/10 text-[var(--text-secondary)]'
                  }`}
                >
                  {PATTERNS[k].label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-full bg-white/65 dark:bg-white/10 p-1 text-xs">
              {soundMode === 'off' ? <VolumeX size={13} className="ml-2 mr-1 opacity-60" /> : <Volume2 size={13} className="ml-2 mr-1 text-[#4A7D6C]" />}
              {(['off', 'drone', 'rain'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => applySound(m)}
                  className={`rounded-full px-2.5 py-1 capitalize text-[11px] font-medium ${
                    soundMode === m ? 'bg-white text-[#2C2824] shadow-xs' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Center Lotus Animation */}
          <div className="relative h-[260px] w-[260px] flex items-center justify-center my-6">
            <motion.div
              animate={{ scale: phase.scale, rotate: running ? 360 : 0 }}
              transition={{
                scale: { duration: phase.label === 'Exhale' ? pat.exhale : phase.label === 'Inhale' ? pat.inhale : 0.8, ease: 'easeInOut' },
                rotate: { duration: 60, repeat: running ? Infinity : 0, ease: 'linear' },
              }}
              className="relative h-full w-full flex items-center justify-center"
            >
              {Array.from({ length: 10 }).map((_, i) => {
                const ang = (i * Math.PI * 2) / 10;
                return (
                  <span
                    key={i}
                    className="absolute h-[126px] w-[126px] rounded-full mix-blend-multiply dark:mix-blend-screen"
                    style={{
                      backgroundColor: i % 2 === 0 ? '#A4D4C9' : '#B5B8E6',
                      opacity: 0.42,
                      transform: `translate(${Math.cos(ang) * 32}px, ${Math.sin(ang) * 32}px)`,
                    }}
                  />
                );
              })}
            </motion.div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <span className="font-display text-[48px] leading-none text-[#243438] dark:text-[#EEF4F2]">
                {phase.label}
              </span>
              <span className="mt-2 text-xs font-medium text-[#466066] dark:text-[#C5D8DB]">
                {phase.sub}
              </span>
              <span className="mt-3 rounded-full bg-white/65 dark:bg-black/25 px-3 py-0.5 text-xs font-semibold tabular-nums text-[#2E383C] dark:text-white">
                {mm}:{ss}
              </span>
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="w-full flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-1.5 mr-2">
              {[1, 3, 5, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setElapsed(0);
                    setMinutes(m);
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium tabular-nums ${
                    minutes === m
                      ? 'bg-[#2E2720] text-[#FCF8F2]'
                      : 'bg-white/65 dark:bg-white/10 text-[var(--text-secondary)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="rounded-full bg-[#3A6860] hover:bg-[#315851] text-white px-7 py-2.5 text-sm font-medium inline-flex items-center gap-2 shadow-md transition-colors"
            >
              {running ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
              <span>{running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start session'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsed(0);
              }}
              aria-label="Reset session"
              className="h-10 w-10 rounded-full bg-white/75 dark:bg-white/10 flex items-center justify-center text-[var(--text-primary)] hover:bg-white"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </section>

        {/* Session Log Sidebar */}
        <section className="lg:col-span-4 meadow-card p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="font-display text-3xl leading-none">Practice log</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
              {logs.length} sessions · {totalMinsAll} mindful minutes total
            </p>
            <div className="mt-5 space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)] py-8 text-center">
                  Complete your first session to begin logging stillness.
                </p>
              ) : (
                logs.map((l) => (
                  <div
                    key={l.id}
                    className="group relative rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-soft)] p-3.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-medium">{formatShortDate(l.date)}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Pattern {l.pattern} · {l.cycles} cycles
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[#DCECE7] text-[#356155] px-2.5 py-1 text-xs font-semibold tabular-nums">
                        {Math.max(1, Math.round(l.durationSeconds / 60))}m
                      </span>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setMenuOpenId((id) => (id === l.id ? null : l.id))}
                          aria-label="Session options"
                          className="h-7 w-7 rounded-full flex items-center justify-center text-[var(--text-muted)] opacity-55 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 hover:bg-black/5 transition-all"
                        >
                          <MoreHorizontal size={14} />
                        </button>
                        {menuOpenId === l.id && (
                          <div
                            className="absolute right-0 top-8 z-20 w-36 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-[var(--shadow-float)] py-1.5 text-xs font-medium"
                            onMouseLeave={() => setMenuOpenId(null)}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                deleteSession(l.id);
                              }}
                              className="w-full px-3 py-1.5 flex items-center gap-2 text-[#B24E4E] hover:bg-[#F9EAEA]"
                            >
                              <Trash2 size={13} /> Remove log
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-card-alt)] p-4 text-xs text-[var(--text-secondary)] leading-relaxed">
            Completing a session awards <strong>+15 XP</strong> and automatically updates your Meditation habit and Garden growth.
          </div>
        </section>
      </div>
    </div>
  );
};
