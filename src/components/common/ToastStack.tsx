import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';

const TONE_MAP = {
  sage: 'bg-[#E8F1EA] text-[#35503A] border-[#C5DBC9]',
  walnut: 'bg-[#F5EADF] text-[#5B3E26] border-[#E0CEB9]',
  water: 'bg-[#E6F1F9] text-[#2F5576] border-[#C1D9EB]',
  lavender: 'bg-[#ECEBF5] text-[#454170] border-[#D3D1E8]',
  rose: 'bg-[#F6E8EC] text-[#6B3A49] border-[#E5C6D0]',
};

export const ToastStack: React.FC = () => {
  const toasts = useMeadowStore((s) => s.toasts);
  const dismissToast = useMeadowStore((s) => s.dismissToast);

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 right-5 z-[60] flex flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-full border px-4 py-2.5 shadow-[var(--shadow-float)] text-sm font-medium ${
              TONE_MAP[toast.tone || 'sage']
            }`}
          >
            <Sparkles size={15} className="shrink-0 opacity-80" />
            <span>{toast.text}</span>
            {toast.xp ? (
              <span className="rounded-full bg-white/75 px-2 py-0.5 text-xs font-semibold tabular-nums">
                +{toast.xp} XP
              </span>
            ) : null}
            {toast.onUndo ? (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  dismissToast(toast.id);
                }}
                className="ml-0.5 rounded-full bg-black/10 hover:bg-black/15 px-2.5 py-0.5 text-xs font-semibold transition-colors"
              >
                Undo
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="ml-1 opacity-60 hover:opacity-100"
            >
              <X size={13} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
