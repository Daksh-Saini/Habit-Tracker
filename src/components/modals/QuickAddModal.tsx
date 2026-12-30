import React from 'react';
import { BookOpen, CalendarDays, CheckSquare, Droplets, Repeat2, Target } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import { Modal } from '../common/Modal';

interface QuickAddModalProps {
  open: boolean;
  onClose: () => void;
  onOpenHabit: () => void;
  onOpenEvent: () => void;
  onOpenGoal: () => void;
  onOpenBook: () => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  open,
  onClose,
  onOpenHabit,
  onOpenEvent,
  onOpenGoal,
  onOpenBook,
}) => {
  const pourWaterGlass = useMeadowStore((s) => s.pourWaterGlass);
  const setRoute = useMeadowStore((s) => s.setRoute);

  const actions = [
    { label: 'Plant a habit', desc: 'Daily or weekly ritual', icon: Repeat2, color: '#7FA186', onClick: () => { onClose(); onOpenHabit(); } },
    { label: 'Add a task', desc: 'Plan today in Daily Planner', icon: CheckSquare, color: '#8C623F', onClick: () => { onClose(); setRoute('planner'); } },
    { label: 'Schedule an event', desc: 'Add to your calendar', icon: CalendarDays, color: '#798DA1', onClick: () => { onClose(); onOpenEvent(); } },
    { label: 'Set a goal', desc: 'Milestones or targets', icon: Target, color: '#8C87BF', onClick: () => { onClose(); onOpenGoal(); } },
    { label: 'Add a book', desc: 'Track on your walnut shelf', icon: BookOpen, color: '#B87E62', onClick: () => { onClose(); onOpenBook(); } },
    { label: 'Pour a glass of water', desc: '+1 glass right now', icon: Droplets, color: '#4D7BA6', onClick: () => { pourWaterGlass(1); onClose(); } },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Quick add" subtitle="Grow one small thing right now.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.label}
              type="button"
              onClick={a.onClick}
              className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card-alt)] hover:bg-[var(--bg-card-muted)] p-4 text-left transition-all hover:-translate-y-0.5"
            >
              <span
                className="h-10 w-10 rounded-2xl flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: a.color }}
              >
                <Icon size={18} />
              </span>
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{a.label}</div>
                <div className="text-xs text-[var(--text-secondary)]">{a.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
    </Modal>
  );
};
