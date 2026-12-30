import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sprout } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import { getLocalTimeGreeting } from '../../utils/date';

export const WelcomeScreen: React.FC = () => {
  const completeOnboarding = useMeadowStore((s) => s.completeOnboarding);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const { period } = getLocalTimeGreeting();
  const isNight = period === 'night';
  const trimmed = name.trim();
  const initials = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) {
      setError('Please enter your name to begin.');
      return;
    }
    setError('');
    completeOnboarding(trimmed);
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4 sm:p-8"
      style={{
        background: isNight
          ? 'linear-gradient(180deg, #1E2542 0%, #343C66 48%, #2E483C 100%)'
          : 'linear-gradient(180deg, #DCE7EE 0%, #EFEADF 52%, #F3ECE1 100%)',
      }}
    >
      {/* Panoramic soft meadow hills along bottom */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="xMidYMax slice"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44vh] w-full"
        aria-hidden="true"
      >
        {isNight && (
          <>
            <circle cx="240" cy="48" r="2" fill="#FFF7DC" opacity="0.7" />
            <circle cx="520" cy="24" r="1.5" fill="#FFF7DC" opacity="0.6" />
            <circle cx="960" cy="38" r="2" fill="#FFF7DC" opacity="0.75" />
            <circle cx="1220" cy="64" r="1.6" fill="#FFF7DC" opacity="0.65" />
          </>
        )}
        <path
          d="M0 185 Q360 112 720 174 Q1080 230 1440 148 L1440 320 L0 320 Z"
          fill={isNight ? '#334843' : '#B7CEB5'}
          fillOpacity="0.62"
        />
        <path
          d="M0 220 Q420 156 840 218 Q1160 256 1440 200 L1440 320 L0 320 Z"
          fill={isNight ? '#283B33' : '#85AD84'}
          fillOpacity="0.78"
        />
        <path
          d="M0 252 Q300 228 690 258 Q1060 282 1440 242 L1440 320 L0 320 Z"
          fill={isNight ? '#1E3028' : '#5F8F64'}
        />
        {/* Delicate sprouting flowers */}
        {[
          { x: 180, y: 266, c: '#E99574' },
          { x: 310, y: 256, c: '#9A94D6' },
          { x: 1120, y: 260, c: '#F2BE5C' },
          { x: 1260, y: 250, c: '#DC8AA2' },
        ].map((f) => (
          <g key={f.x}>
            <line x1={f.x} y1={f.y + 18} x2={f.x} y2={f.y - 12} stroke="#49764E" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx={f.x} cy={f.y - 14} r="7" fill={f.c} />
            <circle cx={f.x} cy={f.y - 14} r="2.8" fill="#FFF8DC" />
          </g>
        ))}
      </svg>

      {/* Soft sun/moon glow behind card */}
      <div
        className="pointer-events-none absolute top-10 right-[12%] h-36 w-36 rounded-full blur-2xl opacity-55"
        style={{ backgroundColor: isNight ? '#CED6F5' : '#FCE5A2' }}
        aria-hidden="true"
      />

      {/* Main Welcome Card */}
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[460px] rounded-[32px] border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-[var(--shadow-float)] p-7 sm:p-10 text-center"
      >
        <div className="mx-auto mb-5 h-16 w-16 rounded-full bg-[var(--accent-walnut-soft)] border border-[var(--border-soft)] flex items-center justify-center text-[var(--accent-walnut)] shadow-sm transition-all">
          {initials ? (
            <span className="font-display text-3xl leading-none">{initials}</span>
          ) : (
            <Sprout size={28} strokeWidth={1.7} />
          )}
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
          Meadow · Personal Life OS
        </p>

        <h1 className="mt-2 font-display text-[46px] sm:text-[52px] leading-[0.98] text-[var(--text-primary)]">
          Welcome home
        </h1>

        <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
          Grow a better version of yourself, one day at a time. What should we call you?
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-3.5 text-left" noValidate>
          <div>
            <label
              htmlFor="onboarding-name"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5 pl-1"
            >
              Your name
            </label>
            <input
              id="onboarding-name"
              type="text"
              autoFocus
              autoComplete="given-name"
              maxLength={40}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter your name"
              className="w-full rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-card-alt)] px-4 py-3.5 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-walnut)] focus:ring-2 focus:ring-[var(--accent-walnut)]/15 transition-all"
            />
            {error && (
              <p className="mt-1.5 pl-1 text-xs font-medium text-[#A44A3F]" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[var(--accent-walnut)] hover:bg-[var(--accent-walnut-hover)] text-[#FCF9F4] text-sm font-medium inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(110,72,40,0.5)] active:scale-[0.99] transition-all"
          >
            <span>Begin my meadow</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <p className="mt-5 text-[11.5px] text-[var(--text-muted)]">
          Your name and progress are saved locally in this browser for future visits.
        </p>
      </motion.div>
    </div>
  );
};
