import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import { toDateKey } from '../../utils/date';

const DURATIONS = [1, 3, 5, 10];
// 4s inhale, 4s hold, 6s exhale = 14s cycle
const INHALE = 4;
const HOLD = 4;
const EXHALE = 6;
const CYCLE = INHALE + HOLD + EXHALE;

export const BreatheWidget: React.FC = () => {
  const recordMindfulnessSession = useMeadowStore((s) => s.recordMindfulnessSession);
  const setRoute = useMeadowStore((s) => s.setRoute);

  const [selectedMin, setSelectedMin] = useState(1);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const totalSec = selectedMin * 60;

  // Optional gentle ambient drone (strictly off by default!)
  const toggleSound = () => {
    if (!soundOn) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.value = 174; // gentle calm Solfeggio tone
        osc2.type = 'sine';
        osc2.frequency.value = 261;
        gain.gain.value = 0.035;
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        audioCtxRef.current = ctx;
        gainRef.current = gain;
        setSoundOn(true);
      } catch {
        setSoundOn(false);
      }
    } else {
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
      gainRef.current = null;
      setSoundOn(false);
    }
  };

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= totalSec) {
          setRunning(false);
          recordMindfulnessSession({
            date: toDateKey(),
            completedAt: new Date().toISOString(),
            durationSeconds: totalSec,
            cycles: Math.max(1, Math.floor(totalSec / CYCLE)),
            pattern: '4-4-6',
          });
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, totalSec, recordMindfulnessSession]);

  const cyclePos = elapsed % CYCLE;
  const phase = !running && elapsed === 0
    ? 'Begin'
    : cyclePos < INHALE
      ? 'Inhale'
      : cyclePos < INHALE + HOLD
        ? 'Hold'
        : 'Exhale';

  const petalScale =
    phase === 'Inhale' ? 1.18 : phase === 'Hold' ? 1.18 : phase === 'Exhale' ? 0.84 : 1;

  const remaining = Math.max(0, totalSec - elapsed);
  const mm = Math.floor(remaining / 60);
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <section
      className="relative rounded-[26px] border border-[var(--border-soft)] shadow-[var(--shadow-card)] p-5 sm:p-6 flex flex-col justify-between overflow-hidden"
      style={{
        background: 'linear-gradient(140deg, var(--card-breathe-from) 0%, var(--card-breathe-to) 100%)',
      }}
    >
      <div className="flex items-baseline justify-between gap-2">
        <button
          type="button"
          onClick={() => setRoute('mindfulness')}
          className="font-display text-[30px] leading-none text-[var(--text-primary)] hover:opacity-80"
        >
          Breathe
        </button>
        <div className="flex items-center gap-2">
          <span className="text-[12px] text-[var(--text-secondary)]">
            {running || elapsed > 0 ? `${mm}:${ss}` : 'A minute is enough'}
          </span>
          <button
            type="button"
            onClick={toggleSound}
            title={soundOn ? 'Mute ambient tone' : 'Play soft ambient tone'}
            aria-label={soundOn ? 'Mute ambient tone' : 'Play soft ambient tone'}
            className="h-7 w-7 rounded-full bg-white/60 dark:bg-white/10 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
        </div>
      </div>

      {/* Overlapping Lotus Rings Breathing Visual */}
      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        className="relative my-3 mx-auto h-[156px] w-[156px] flex items-center justify-center focus:outline-none group"
        aria-label={running ? 'Pause breathing exercise' : 'Start breathing exercise'}
      >
        <motion.div
          animate={{ scale: petalScale, rotate: running ? 360 : 0 }}
          transition={{
            scale: { duration: phase === 'Exhale' ? 5.5 : 3.6, ease: 'easeInOut' },
            rotate: { duration: 48, repeat: running ? Infinity : 0, ease: 'linear' },
          }}
          className="relative h-full w-full flex items-center justify-center"
        >
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * Math.PI) / 4;
            return (
              <span
                key={i}
                className="absolute h-[84px] w-[84px] rounded-full mix-blend-multiply dark:mix-blend-screen transition-opacity"
                style={{
                  backgroundColor: i % 2 === 0 ? '#A9D6CC' : '#B9BCE6',
                  opacity: 0.42,
                  transform: `translate(${Math.cos(angle) * 20}px, ${Math.sin(angle) * 20}px)`,
                }}
              />
            );
          })}
        </motion.div>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[26px] leading-none text-[#28383C] dark:text-[#EDF4F2]">
            {phase}
          </span>
          {(running || elapsed > 0) && (
            <span className="mt-1 text-[10px] font-medium uppercase tracking-widest text-[#4A6268] dark:text-[#BFD4D8]">
              {phase === 'Inhale' ? '4s' : phase === 'Hold' ? '4s' : '6s'}
            </span>
          )}
        </div>
      </button>

      {/* Duration pills + Reset */}
      <div className="flex items-center justify-center gap-1.5 flex-wrap">
        {DURATIONS.map((m) => {
          const active = selectedMin === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsed(0);
                setSelectedMin(m);
              }}
              className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors tabular-nums ${
                active
                  ? 'bg-[#312821] text-[#FCF8F2] shadow-sm'
                  : 'bg-white/65 dark:bg-white/10 text-[var(--text-secondary)] hover:bg-white/90'
              }`}
            >
              {m} min
            </button>
          );
        })}
        {elapsed > 0 && (
          <>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              aria-label={running ? 'Pause' : 'Resume'}
              className="h-7 w-7 rounded-full bg-white/75 flex items-center justify-center text-[#312821]"
            >
              {running ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsed(0);
              }}
              aria-label="Reset breathing session"
              className="h-7 w-7 rounded-full bg-white/75 flex items-center justify-center text-[#312821]"
            >
              <RotateCcw size={12} />
            </button>
          </>
        )}
      </div>
    </section>
  );
};
