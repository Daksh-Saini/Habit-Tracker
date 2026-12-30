import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronsLeft,
  ChevronsRight,
  Compass,
  Home,
  Menu,
  NotebookPen,
  PieChart,
  Plus,
  Repeat2,
  Settings,
  Target,
  Trees,
  Wind,
  X,
} from 'lucide-react';
import { useMeadowStore } from '../../store/useMeadowStore';
import type { NavRoute } from '../../types';
import { computeGardenProgress, computeTotalXp } from '../../utils/calculations';
import { cn } from '../../utils/cn';
import { AvatarBadge } from '../common/AvatarBadge';
import { ProgressRing } from '../common/ProgressRing';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: React.FC<{ size?: number; strokeWidth?: number; className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'planner', label: 'Daily Planner', icon: NotebookPen },
  { id: 'library', label: 'Library', icon: BookOpen },
  { id: 'habits', label: 'My Habits', icon: Repeat2 },
  { id: 'garden', label: 'My Garden', icon: Trees },
  { id: 'balance', label: 'Life Balance', icon: PieChart },
  { id: 'mindfulness', label: 'Breathe', icon: Wind },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
];

const MOBILE_TABS: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'habits', label: 'Habits', icon: Repeat2 },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'garden', label: 'Garden', icon: Trees },
];

export const AppShell: React.FC<{
  children: React.ReactNode;
  onQuickAdd: () => void;
}> = ({ children, onQuickAdd }) => {
  const activeRoute = useMeadowStore((s) => s.activeRoute);
  const setRoute = useMeadowStore((s) => s.setRoute);
  const expanded = useMeadowStore((s) => s.sidebarExpanded);
  const setExpanded = useMeadowStore((s) => s.setSidebarExpanded);
  const habits = useMeadowStore((s) => s.habits);
  const habitLogs = useMeadowStore((s) => s.habitLogs);
  const bonusXp = useMeadowStore((s) => s.bonusXp);
  const settings = useMeadowStore((s) => s.settings);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeRoute]);

  const totalXp = computeTotalXp(habits, habitLogs, bonusXp);
  const garden = computeGardenProgress(totalXp);
  const levelPct = Math.round((garden.xpIntoLevel / garden.levelSize) * 100);

  return (
    <div className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] flex">
      {/* Desktop Floating Botanical Rail */}
      <aside
        className={cn(
          'hidden lg:flex fixed left-3.5 top-3.5 bottom-3.5 z-40 flex-col rounded-[28px] bg-[var(--bg-rail)] border border-[var(--border-soft)] shadow-[var(--shadow-rail)] transition-all duration-300 ease-out py-3.5',
          expanded ? 'w-[228px] px-3' : 'w-[62px] items-center px-1.5'
        )}
        aria-label="Primary navigation"
      >
        {/* Expand / collapse toggle */}
        <div className={cn('flex items-center mb-3', expanded ? 'justify-between px-1.5' : 'justify-center')}>
          {expanded && (
            <button
              type="button"
              onClick={() => setRoute('dashboard')}
              className="flex items-center gap-2 group"
            >
              <span className="h-7 w-7 rounded-full bg-[#8C623F]/15 text-[var(--accent-walnut)] flex items-center justify-center">
                <Compass size={15} />
              </span>
              <span className="font-display text-2xl leading-none text-[var(--text-primary)]">
                Meadow
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            className="h-8 w-8 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            {expanded ? <ChevronsLeft size={16} /> : <ChevronsRight size={16} />}
          </button>
        </div>

        {/* Primary Quick Add (+) Button */}
        <button
          type="button"
          onClick={onQuickAdd}
          title="Quick add"
          aria-label="Quick add habit, task, event, or goal"
          className={cn(
            'mb-4 flex items-center justify-center rounded-full bg-[var(--accent-walnut)] text-[#FCF9F4] shadow-[0_6px_16px_-4px_rgba(104,68,38,0.5)] hover:bg-[var(--accent-walnut-hover)] active:scale-95 transition-all',
            expanded ? 'w-full h-10 gap-2 text-sm font-medium' : 'h-10 w-10'
          )}
        >
          <Plus size={18} strokeWidth={2.4} />
          {expanded && <span>Quick add</span>}
        </button>

        {/* Nav Links */}
        <nav className="flex-1 flex flex-col gap-1 overflow-y-auto overflow-x-hidden pr-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoute(item.id)}
                title={!expanded ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative group flex items-center rounded-[14px] transition-all duration-200',
                  expanded ? 'h-10 px-3 gap-3 w-full text-left' : 'h-10 w-10 justify-center mx-auto',
                  active
                    ? 'bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)] font-medium'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                {active && !expanded && (
                  <motion.span
                    layoutId="rail-active-pill"
                    className="absolute inset-0 rounded-[14px] bg-[#9E6A40] shadow-[0_4px_12px_-2px_rgba(120,76,40,0.45)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon
                  size={18}
                  strokeWidth={active ? 2.15 : 1.75}
                  className={cn('relative z-10 shrink-0', active && !expanded && 'text-[#FCF9F4]')}
                />
                {expanded && (
                  <span className="relative z-10 text-sm truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Settings + Level Ring & Profile */}
        <div className="pt-3 mt-2 border-t border-[var(--border-soft)] flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setRoute('settings')}
            title="Settings"
            aria-label="Settings"
            className={cn(
              'flex items-center rounded-[14px] transition-colors',
              expanded ? 'h-10 px-3 gap-3 w-full text-left' : 'h-10 w-10 justify-center mx-auto',
              activeRoute === 'settings'
                ? 'bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            <Settings size={18} strokeWidth={1.8} />
            {expanded && <span className="text-sm font-medium">Settings</span>}
          </button>

          <button
            type="button"
            onClick={() => setRoute('garden')}
            title={`Level ${garden.level} · ${garden.xpToNextLevel} XP to next level`}
            className={cn(
              'flex items-center rounded-[16px] hover:bg-[var(--bg-card-muted)] transition-colors py-1',
              expanded ? 'px-2 gap-2.5 w-full text-left' : 'justify-center mx-auto'
            )}
          >
            {expanded ? (
              <>
                <AvatarBadge size={34} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate text-[var(--text-primary)]">
                    {settings.displayName}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate tabular-nums">
                    Level {garden.level} · {garden.currentStage.name}
                  </div>
                </div>
              </>
            ) : (
              <ProgressRing
                value={levelPct}
                size={36}
                strokeWidth={2.8}
                color="var(--accent-walnut)"
                trackColor="rgba(140, 98, 63, 0.16)"
              >
                <span className="text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                  {garden.level}
                </span>
              </ProgressRing>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 px-4 flex items-center justify-between bg-[var(--bg-canvas)]/90 backdrop-blur-md border-b border-[var(--border-soft)]">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="h-9 w-9 rounded-full flex items-center justify-center bg-[var(--bg-card)] border border-[var(--border-soft)] text-[var(--text-primary)]"
        >
          <Menu size={18} />
        </button>
        <button
          type="button"
          onClick={() => setRoute('dashboard')}
          className="font-display text-2xl text-[var(--text-primary)]"
        >
          Meadow
        </button>
        <button
          type="button"
          onClick={onQuickAdd}
          aria-label="Quick add"
          className="h-9 w-9 rounded-full bg-[var(--accent-walnut)] text-[#FCF9F4] flex items-center justify-center shadow-sm"
        >
          <Plus size={18} />
        </button>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative w-72 max-w-[82vw] h-full bg-[var(--bg-rail)] p-5 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                  <AvatarBadge size={38} />
                  <div>
                    <div className="font-display text-xl leading-none">{settings.displayName}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      Level {garden.level} · {garden.currentStage.name}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="h-8 w-8 rounded-full bg-[var(--bg-card-muted)] flex items-center justify-center"
                >
                  <X size={16} />
                </button>
              </div>
              <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
                {[...NAV_ITEMS, { id: 'settings' as NavRoute, label: 'Settings', icon: Settings }].map(
                  (item) => {
                    const Icon = item.icon;
                    const active = activeRoute === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setRoute(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={cn(
                          'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm transition-colors',
                          active
                            ? 'bg-[var(--accent-walnut-soft)] text-[var(--accent-walnut)] font-medium'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-muted)]'
                        )}
                      >
                        <Icon size={18} />
                        <span>{item.label}</span>
                      </button>
                    );
                  }
                )}
              </nav>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main
        className={cn(
          'flex-1 min-w-0 pt-16 pb-24 lg:pt-3.5 lg:pb-8 px-3 sm:px-5 lg:pr-5 transition-all duration-300',
          expanded ? 'lg:pl-[256px]' : 'lg:pl-[90px]'
        )}
      >
        <div className="mx-auto max-w-[1440px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeRoute}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 px-2 flex items-center justify-around bg-[var(--bg-rail)]/95 backdrop-blur-md border-t border-[var(--border-soft)]"
        aria-label="Mobile navigation"
      >
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setRoute(item.id)}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] transition-colors',
                active ? 'text-[var(--accent-walnut)] font-semibold' : 'text-[var(--text-muted)]'
              )}
            >
              <Icon size={19} strokeWidth={active ? 2.2 : 1.75} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
