import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame, MoreHorizontal, Pencil, Play, Plus, Trash2, Undo2 } from 'lucide-react';
import type { Habit, HabitLogEntry } from '../../types';
import { formatDurationCompact } from '../../utils/calculations';
import { BotanicalFlower } from '../common/BotanicalFlower';
import { HabitIcon } from '../common/HabitIcon';
import { ProgressRing } from '../common/ProgressRing';

interface HabitCardTileProps {
  habit: Habit;
  entry?: HabitLogEntry;
  streak: number;
  onToggle: () => void;
  onIncrement: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const HabitCardTile: React.FC<HabitCardTileProps> = ({
  habit,
  entry,
  streak,
  onToggle,
  onIncrement,
  onEdit,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [xpPop, setXpPop] = useState<number | null>(null);

  const value = entry?.value ?? 0;
  const completed = !!entry?.completed;
  const pct =
    habit.targetValue > 0 ? Math.min(100, Math.round((value / habit.targetValue) * 100)) : completed ? 100 : 0;

  const isWave = !completed && habit.targetType !== 'check' && pct > 0 && pct < 100;

  const subtitle = (() => {
    if (completed) {
      if (habit.unit === 'hours') return `${value || habit.targetValue} hours`;
      if (habit.targetType === 'duration') return formatDurationCompact(Math.max(value, habit.targetValue));
      if (habit.targetType === 'count') return `${value} / ${habit.targetValue} ${habit.unit}`.trim();
      return 'Done';
    }
    if (habit.unit === 'hours') {
      return `${value} / ${habit.targetValue} hours`;
    }
    if (habit.targetType === 'duration') {
      return `${formatDurationCompact(value)} / ${formatDurationCompact(habit.targetValue)}`;
    }
    if (habit.targetType === 'count') {
      return `${value.toLocaleString()} / ${habit.targetValue.toLocaleString()} ${habit.unit}`.trim();
    }
    return 'Not yet';
  })();

  const handleToggleWithPop = () => {
    if (!completed) {
      setXpPop(habit.xpReward);
      window.setTimeout(() => setXpPop(null), 1100);
    }
    onToggle();
  };

  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className="group relative rounded-[22px] border border-[var(--border-soft)] overflow-hidden p-3.5 min-h-[132px] flex flex-col justify-between transition-shadow hover:shadow-[0_10px_24px_-12px_rgba(92,71,48,0.18)]"
      style={{
        backgroundColor: completed ? habit.tintBg : '#FBF7F1',
      }}
    >
      {/* Watercolor background wash when completed */}
      {completed && (
        <div
          className="absolute inset-0 pointer-events-none opacity-65"
          style={{
            background: `linear-gradient(155deg, ${habit.tintBg} 20%, ${habit.waveColor} 115%)`,
          }}
        />
      )}

      {/* Animated partial-progress wave fill */}
      {isWave && (
        <div
          className="absolute left-0 right-0 bottom-0 pointer-events-none transition-all duration-700 ease-out overflow-hidden"
          style={{ height: `${Math.max(24, Math.min(82, pct * 0.78 + 14))}%` }}
        >
          <svg
            viewBox="0 0 400 32"
            preserveAspectRatio="none"
            className="w-[200%] h-4 -mb-px animate-wave-slide"
            aria-hidden="true"
          >
            <path
              d="M0 14 Q50 4 100 14 T200 14 T300 14 T400 14 L400 32 L0 32 Z"
              fill={habit.waveColor}
              fillOpacity={0.78}
            />
          </svg>
          <div className="h-full w-full" style={{ backgroundColor: habit.waveColor, opacity: 0.78 }} />
        </div>
      )}

      {/* Top Row: Ring / Check + Streak + Quick Action / Menu */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={handleToggleWithPop}
            aria-label={completed ? `Undo ${habit.name}` : `Complete ${habit.name}`}
            className="focus:outline-none active:scale-90 transition-transform"
          >
            {completed ? (
              <div
                className="h-9 w-9 rounded-full flex items-center justify-center shadow-sm text-white"
                style={{ backgroundColor: habit.accentColor }}
              >
                <Check size={17} strokeWidth={2.7} />
              </div>
            ) : (
              <ProgressRing
                value={pct}
                size={36}
                strokeWidth={2.8}
                color={habit.accentColor}
                trackColor="rgba(120, 100, 76, 0.14)"
              >
                <HabitIcon
                  name={habit.iconName}
                  size={15}
                  style={{ color: habit.accentColor }}
                />
              </ProgressRing>
            )}
          </button>

          {streak > 0 && (
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums text-[#63594D]">
              <Flame size={12} className="text-[#C8744A]" />
              {habit.frequency === 'weekly' ? `${streak}w` : streak}
            </span>
          )}
        </div>

        <div className="relative flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onDelete}
            title={`Delete ${habit.name}`}
            aria-label={`Delete ${habit.name}`}
            className="h-6 w-6 rounded-full flex items-center justify-center text-[#7E7467]/75 hover:text-[#B24E4E] hover:bg-[#F9EAEA] transition-all shrink-0"
          >
            <Trash2 size={12.5} />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={`Options for ${habit.name}`}
            className="h-6 w-5 rounded-full flex items-center justify-center text-[#6F665A]/80 hover:text-[#2E302B] hover:bg-black/5 transition-all shrink-0"
          >
            <MoreHorizontal size={14} />
          </button>
          {!completed && (
            <button
              type="button"
              onClick={habit.targetType === 'check' ? handleToggleWithPop : onIncrement}
              title={habit.targetType === 'check' ? 'Complete habit' : `Add ${habit.stepValue} ${habit.unit}`}
              aria-label={habit.targetType === 'check' ? `Complete ${habit.name}` : `Increment ${habit.name}`}
              className="h-6 w-6 rounded-full flex items-center justify-center bg-black/[0.06] hover:bg-black/[0.12] text-[#4E453A] transition-colors active:scale-90 shrink-0"
            >
              {habit.targetType === 'check' ? <Play size={10} className="ml-0.5 fill-current" /> : <Plus size={12} />}
            </button>
          )}

          {menuOpen && (
            <div
              className="absolute right-0 top-8 z-30 w-36 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] shadow-[var(--shadow-float)] py-1.5 text-xs font-medium text-[var(--text-primary)]"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleToggleWithPop();
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[var(--bg-card-muted)]"
              >
                {completed ? <Undo2 size={13} /> : <Check size={13} />}
                <span>{completed ? 'Undo today' : 'Mark done'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit();
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[var(--bg-card-muted)]"
              >
                <Pencil size={13} />
                <span>Edit habit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete();
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 text-[#B24E4E] hover:bg-[#F9EAEA]"
              >
                <Trash2 size={13} />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* XP Burst pop */}
      {xpPop !== null && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: -12, scale: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none absolute right-9 top-9 z-20 text-[11px] font-bold tabular-nums text-[#634832] bg-white/75 rounded-full px-2 py-0.5 shadow-sm"
        >
          +{xpPop} XP
        </motion.div>
      )}

      {/* Bottom Row: Label + Mini Blooming Flower */}
      <div className="relative z-10 flex items-end justify-between gap-2 pt-3">
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-[#2E302B] leading-tight truncate">
            {habit.name}
          </div>
          <div className="mt-0.5 text-[12px] text-[#5F5A51] tabular-nums truncate">
            {subtitle}
          </div>
        </div>
        <div className="shrink-0 -mr-1.5 -mb-2 pointer-events-none">
          <BotanicalFlower
            variant={habit.flowerVariant}
            color={habit.flowerColor}
            bloomed={completed}
            size={42}
          />
        </div>
      </div>
    </motion.div>
  );
};
