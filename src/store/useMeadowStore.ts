import { create } from 'zustand';
import { localStorageAdapter } from '../services/storage';
import type {
  Book,
  CalendarEvent,
  DailyReflection,
  DashboardWidgetsConfig,
  Goal,
  Habit,
  HabitLogEntry,
  MeadowDataSnapshot,
  MindfulnessSession,
  MoodEntry,
  NavRoute,
  TaskItem,
  ToastMessage,
  UserSettings,
} from '../types';
import { uid } from '../utils/cn';
import { toDateKey } from '../utils/date';
import { createBlankData, createSeedData, DEFAULT_SETTINGS } from './seedData';

interface MeadowStore extends MeadowDataSnapshot {
  activeRoute: NavRoute;
  sidebarExpanded: boolean;
  selectedDate: string; // YYYY-MM-DD (used by planner/calendar/dashboard context)
  toasts: ToastMessage[];
  activeTimerHabitId: string | null;
  quickAddOpen: boolean;

  setRoute: (route: NavRoute) => void;
  setSidebarExpanded: (expanded: boolean) => void;
  setSelectedDate: (dateKey: string) => void;
  setQuickAddOpen: (open: boolean) => void;
  setActiveTimerHabitId: (id: string | null) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Habits
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => void;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitComplete: (habitId: string, dateKey?: string) => void;
  incrementHabitProgress: (habitId: string, delta?: number, dateKey?: string) => void;
  setHabitValue: (habitId: string, value: number, dateKey?: string) => void;

  // Hydration
  pourWaterGlass: (delta?: number, dateKey?: string) => void;
  setWaterGoal: (goal: number) => void;

  // Sleep
  setSleepHours: (hours: number, dateKey?: string) => void;

  // Mood
  setMood: (patch: Partial<MoodEntry>, dateKey?: string) => void;

  // Tasks & Top 3
  addTask: (task: Omit<TaskItem, 'id'>) => void;
  updateTask: (id: string, patch: Partial<TaskItem>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  toggleTaskTopThree: (id: string) => void;

  // Calendar events
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  toggleEventComplete: (id: string) => void;

  // Goals
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  adjustGoalValue: (id: string, delta: number) => void;
  addMilestone: (goalId: string, title: string) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  deleteMilestone: (goalId: string, milestoneId: string) => void;

  // Books
  addBook: (book: Omit<Book, 'id'>) => void;
  updateBook: (id: string, patch: Partial<Book>) => void;
  deleteBook: (id: string) => void;

  // Mindfulness
  recordMindfulnessSession: (session: Omit<MindfulnessSession, 'id'>) => void;
  deleteMindfulnessSession: (id: string) => void;

  // Reflections
  setReflection: (dateKey: string, patch: Partial<DailyReflection>) => void;
  clearReflection: (dateKey: string) => void;

  // Onboarding & Data Management
  completeOnboarding: (displayName: string) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  toggleWidget: (widgetKey: keyof DashboardWidgetsConfig) => void;
  resetDemoData: () => void;
  clearAllData: () => void;
  exportDataJson: () => string;
  importDataJson: (raw: string) => { ok: boolean; message: string };
}

function extractSnapshot(state: MeadowStore): MeadowDataSnapshot {
  return {
    version: state.version,
    habits: state.habits,
    habitLogs: state.habitLogs,
    hydrationLogs: state.hydrationLogs,
    sleepLogs: state.sleepLogs,
    moodLogs: state.moodLogs,
    tasks: state.tasks,
    events: state.events,
    goals: state.goals,
    books: state.books,
    mindfulnessLogs: state.mindfulnessLogs,
    reflections: state.reflections,
    bonusXp: state.bonusXp,
    settings: state.settings,
    hasDemoData: state.hasDemoData,
    hasCompletedOnboarding: state.hasCompletedOnboarding,
  };
}

function getInitialSnapshot(): MeadowDataSnapshot {
  const saved = localStorageAdapter.load();
  if (saved) {
    const trimmedName = (saved.settings?.displayName || '').trim();
    return {
      ...createBlankData(),
      ...saved,
      hasCompletedOnboarding: Boolean(saved.hasCompletedOnboarding && trimmedName),
      settings: {
        ...DEFAULT_SETTINGS,
        ...saved.settings,
        displayName: trimmedName,
        notifications: {
          ...DEFAULT_SETTINGS.notifications,
          ...(saved.settings?.notifications || {}),
        },
        widgets: {
          ...DEFAULT_SETTINGS.widgets,
          ...(saved.settings?.widgets || {}),
        },
      },
    };
  }
  return createBlankData();
}

const initial = getInitialSnapshot();

export const useMeadowStore = create<MeadowStore>((set, get) => {
  const persist = () => {
    localStorageAdapter.save(extractSnapshot(get()));
  };

  return {
    ...initial,
    activeRoute: 'dashboard',
    sidebarExpanded: false,
    selectedDate: toDateKey(),
    toasts: [],
    activeTimerHabitId: null,
    quickAddOpen: false,

    setRoute: (route) => set({ activeRoute: route }),
    setSidebarExpanded: (sidebarExpanded) => set({ sidebarExpanded }),
    setSelectedDate: (selectedDate) => set({ selectedDate }),
    setQuickAddOpen: (quickAddOpen) => set({ quickAddOpen }),
    setActiveTimerHabitId: (activeTimerHabitId) => set({ activeTimerHabitId }),

    pushToast: (toast) => {
      const id = uid('toast');
      set((s) => ({ toasts: [...s.toasts.slice(-2), { ...toast, id }] }));
      window.setTimeout(() => {
        get().dismissToast(id);
      }, toast.onUndo ? 5500 : 3200);
    },

    dismissToast: (id) =>
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

    // Habits
    addHabit: (habitData) => {
      const newHabit: Habit = {
        ...habitData,
        id: uid('h'),
        createdAt: toDateKey(),
        isDemo: false,
      };
      set((s) => ({ habits: [...s.habits, newHabit] }));
      persist();
      get().pushToast({ text: `Planted “${newHabit.name}”`, tone: 'sage' });
    },

    updateHabit: (id, patch) => {
      set((s) => ({
        habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
      }));
      persist();
    },

    deleteHabit: (id) => {
      const state = get();
      const idx = state.habits.findIndex((item) => item.id === id);
      if (idx === -1) return;
      const removed = state.habits[idx];
      set((s) => ({ habits: s.habits.filter((item) => item.id !== id) }));
      persist();
      get().pushToast({
        text: `Deleted “${removed.name}”`,
        tone: 'rose',
        onUndo: () => {
          set((s) => {
            if (s.habits.some((h) => h.id === removed.id)) return s;
            const next = [...s.habits];
            next.splice(Math.min(idx, next.length), 0, removed);
            return { habits: next };
          });
          persist();
        },
      });
    },

    toggleHabitComplete: (habitId, dateKey = toDateKey()) => {
      const state = get();
      const habit = state.habits.find((h) => h.id === habitId);
      if (!habit) return;

      const dayLogs = { ...(state.habitLogs[dateKey] || {}) };
      const existing: HabitLogEntry = dayLogs[habitId] || { value: 0, completed: false };
      const willComplete = !existing.completed;

      dayLogs[habitId] = {
        value: willComplete ? habit.targetValue : 0,
        completed: willComplete,
        completedAt: willComplete ? new Date().toISOString() : undefined,
      };

      const nextHydration = { ...state.hydrationLogs };
      const nextSleep = { ...state.sleepLogs };
      if (habit.linkedKind === 'water') {
        nextHydration[dateKey] = willComplete ? state.settings.waterGoal : 0;
      }
      if (habit.linkedKind === 'sleep') {
        nextSleep[dateKey] = willComplete ? state.settings.sleepGoal : Math.max(0, state.sleepLogs[dateKey] || 6);
      }

      set({
        habitLogs: { ...state.habitLogs, [dateKey]: dayLogs },
        hydrationLogs: nextHydration,
        sleepLogs: nextSleep,
      });
      persist();

      if (willComplete) {
        get().pushToast({
          text: `${habit.name} in bloom`,
          xp: habit.xpReward,
          tone: 'sage',
        });
      }
    },

    incrementHabitProgress: (habitId, delta, dateKey = toDateKey()) => {
      const state = get();
      const habit = state.habits.find((h) => h.id === habitId);
      if (!habit) return;

      if (habit.linkedKind === 'water') {
        state.pourWaterGlass(delta ?? habit.stepValue, dateKey);
        return;
      }

      const dayLogs = { ...(state.habitLogs[dateKey] || {}) };
      const existing = dayLogs[habitId] || { value: 0, completed: false };
      const step = delta ?? habit.stepValue;
      const nextValue = Math.max(0, existing.value + step);
      const justCompleted = !existing.completed && nextValue >= habit.targetValue;
      const completed = nextValue >= habit.targetValue;

      dayLogs[habitId] = {
        value: nextValue,
        completed,
        completedAt: completed ? existing.completedAt ?? new Date().toISOString() : undefined,
      };

      set({ habitLogs: { ...state.habitLogs, [dateKey]: dayLogs } });
      persist();

      if (justCompleted) {
        get().pushToast({ text: `${habit.name} complete!`, xp: habit.xpReward, tone: 'sage' });
      }
    },

    setHabitValue: (habitId, value, dateKey = toDateKey()) => {
      const state = get();
      const habit = state.habits.find((h) => h.id === habitId);
      if (!habit) return;
      const safeVal = Math.max(0, value);
      const dayLogs = { ...(state.habitLogs[dateKey] || {}) };
      const prev = dayLogs[habitId] || { value: 0, completed: false };
      const completed = safeVal >= habit.targetValue;

      dayLogs[habitId] = {
        value: safeVal,
        completed,
        completedAt: completed ? prev.completedAt ?? new Date().toISOString() : undefined,
      };

      set({ habitLogs: { ...state.habitLogs, [dateKey]: dayLogs } });
      persist();
    },

    // Hydration (clamped non-negative, synced directly with Drink water habit!)
    pourWaterGlass: (delta = 1, dateKey = toDateKey()) => {
      const state = get();
      const current = state.hydrationLogs[dateKey] ?? 0;
      const next = Math.max(0, current + delta);
      const goal = Math.max(1, state.settings.waterGoal);

      const waterHabit = state.habits.find((h) => h.linkedKind === 'water');
      const nextHabitLogs = { ...state.habitLogs };
      let justHitGoal = false;

      if (waterHabit) {
        const day = { ...(nextHabitLogs[dateKey] || {}) };
        const wasDone = day[waterHabit.id]?.completed ?? false;
        const isDone = next >= goal;
        justHitGoal = !wasDone && isDone;
        day[waterHabit.id] = {
          value: next,
          completed: isDone,
          completedAt: isDone ? day[waterHabit.id]?.completedAt ?? new Date().toISOString() : undefined,
        };
        nextHabitLogs[dateKey] = day;
      }

      set({
        hydrationLogs: { ...state.hydrationLogs, [dateKey]: next },
        habitLogs: nextHabitLogs,
      });
      persist();

      if (justHitGoal) {
        get().pushToast({
          text: 'Daily hydration goal reached!',
          xp: waterHabit?.xpReward ?? 15,
          tone: 'water',
        });
      }
    },

    setWaterGoal: (goal) => {
      const safeGoal = Math.max(1, Math.min(24, Math.round(goal)));
      const state = get();
      const todayKey = toDateKey();
      const nextHabits = state.habits.map((h) =>
        h.linkedKind === 'water' ? { ...h, targetValue: safeGoal } : h
      );
      const waterHabit = nextHabits.find((h) => h.linkedKind === 'water');
      const nextLogs = { ...state.habitLogs };
      if (waterHabit) {
        const val = state.hydrationLogs[todayKey] ?? 0;
        nextLogs[todayKey] = {
          ...(nextLogs[todayKey] || {}),
          [waterHabit.id]: {
            value: val,
            completed: val >= safeGoal,
          },
        };
      }
      set({
        habits: nextHabits,
        habitLogs: nextLogs,
        settings: { ...state.settings, waterGoal: safeGoal },
      });
      persist();
    },

    // Sleep
    setSleepHours: (hours, dateKey = toDateKey()) => {
      const safe = Math.max(0, Math.min(14, Math.round(hours * 2) / 2));
      const state = get();
      const sleepHabit = state.habits.find((h) => h.linkedKind === 'sleep');
      const nextLogs = { ...state.habitLogs };

      if (sleepHabit) {
        const day = { ...(nextLogs[dateKey] || {}) };
        const isDone = safe >= Math.max(4, state.settings.sleepGoal - 1);
        day[sleepHabit.id] = {
          value: safe,
          completed: isDone,
          completedAt: isDone ? day[sleepHabit.id]?.completedAt ?? new Date().toISOString() : undefined,
        };
        nextLogs[dateKey] = day;
      }

      set({
        sleepLogs: { ...state.sleepLogs, [dateKey]: safe },
        habitLogs: nextLogs,
      });
      persist();
    },

    // Mood
    setMood: (patch, dateKey = toDateKey()) => {
      const state = get();
      const existing = state.moodLogs[dateKey] || { mood: 4 as const, energy: 65 };
      set({
        moodLogs: {
          ...state.moodLogs,
          [dateKey]: { ...existing, ...patch },
        },
      });
      persist();
    },

    // Tasks
    addTask: (taskData) => {
      const task: TaskItem = { ...taskData, id: uid('t'), isDemo: false };
      set((s) => ({ tasks: [task, ...s.tasks] }));
      persist();
      get().pushToast({ text: `Added task “${task.title}”`, tone: 'walnut' });
    },

    updateTask: (id, patch) => {
      set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
      persist();
    },

    deleteTask: (id) => {
      const state = get();
      const idx = state.tasks.findIndex((t) => t.id === id);
      if (idx === -1) return;
      const removed = state.tasks[idx];
      set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
      persist();
      get().pushToast({
        text: `Deleted “${removed.title}”`,
        tone: 'rose',
        onUndo: () => {
          set((s) => {
            if (s.tasks.some((t) => t.id === removed.id)) return s;
            const next = [...s.tasks];
            next.splice(Math.min(idx, next.length), 0, removed);
            return { tasks: next };
          });
          persist();
        },
      });
    },

    toggleTaskComplete: (id) => {
      const t = get().tasks.find((item) => item.id === id);
      if (!t) return;
      const nextDone = !t.completed;
      set((s) => ({
        tasks: s.tasks.map((item) => (item.id === id ? { ...item, completed: nextDone } : item)),
        bonusXp: nextDone ? s.bonusXp + 5 : Math.max(0, s.bonusXp - 5),
      }));
      persist();
      if (nextDone) {
        get().pushToast({ text: 'Task completed', xp: 5, tone: 'walnut' });
      }
    },

    toggleTaskTopThree: (id) => {
      set((s) => {
        const target = s.tasks.find((t) => t.id === id);
        if (!target) return s;
        if (target.isTopThree) {
          return {
            tasks: s.tasks.map((t) => (t.id === id ? { ...t, isTopThree: false, topThreeOrder: undefined } : t)),
          };
        }
        const currentTopCount = s.tasks.filter((t) => t.isTopThree && t.dueDate === target.dueDate).length;
        if (currentTopCount >= 3) {
          get().pushToast({ text: 'Unpin one Top 3 item first', tone: 'walnut' });
          return s;
        }
        return {
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, isTopThree: true, topThreeOrder: currentTopCount + 1 } : t
          ),
        };
      });
      persist();
    },

    // Calendar Events
    addEvent: (eventData) => {
      const ev: CalendarEvent = { ...eventData, id: uid('ev'), isDemo: false };
      set((s) => ({ events: [...s.events, ev] }));
      persist();
      get().pushToast({ text: `Scheduled “${ev.title}”`, tone: 'lavender' });
    },

    updateEvent: (id, patch) => {
      set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
      persist();
    },

    deleteEvent: (id) => {
      const state = get();
      const idx = state.events.findIndex((e) => e.id === id);
      if (idx === -1) return;
      const removed = state.events[idx];
      set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
      persist();
      get().pushToast({
        text: `Deleted “${removed.title}”`,
        tone: 'rose',
        onUndo: () => {
          set((s) => {
            if (s.events.some((e) => e.id === removed.id)) return s;
            const next = [...s.events];
            next.splice(Math.min(idx, next.length), 0, removed);
            return { events: next };
          });
          persist();
        },
      });
    },

    toggleEventComplete: (id) => {
      set((s) => ({
        events: s.events.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e)),
      }));
      persist();
    },

    // Goals
    addGoal: (goalData) => {
      const goal: Goal = { ...goalData, id: uid('g'), isDemo: false };
      set((s) => ({ goals: [goal, ...s.goals] }));
      persist();
      get().pushToast({ text: `Goal set: “${goal.title}”`, tone: 'sage' });
    },

    updateGoal: (id, patch) => {
      set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
      persist();
    },

    deleteGoal: (id) => {
      const state = get();
      const idx = state.goals.findIndex((g) => g.id === id);
      if (idx === -1) return;
      const removed = state.goals[idx];
      set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }));
      persist();
      get().pushToast({
        text: `Deleted “${removed.title}”`,
        tone: 'rose',
        onUndo: () => {
          set((s) => {
            if (s.goals.some((g) => g.id === removed.id)) return s;
            const next = [...s.goals];
            next.splice(Math.min(idx, next.length), 0, removed);
            return { goals: next };
          });
          persist();
        },
      });
    },

    adjustGoalValue: (id, delta) => {
      const state = get();
      const goal = state.goals.find((g) => g.id === id);
      if (!goal) return;

      if (goal.progressMode === 'auto_habit' && goal.linkedHabitId) {
        if (delta > 0) {
          state.toggleHabitComplete(goal.linkedHabitId, toDateKey());
        }
        return;
      }

      if (goal.progressMode === 'auto_books') {
        const currentReading = state.books.find((b) => b.status === 'reading');
        if (delta > 0 && currentReading) {
          state.updateBook(currentReading.id, {
            status: 'finished',
            currentPage: currentReading.totalPages,
            finishedDate: toDateKey(),
          });
          get().pushToast({ text: `Finished “${currentReading.title}”`, xp: 30, tone: 'sage' });
        }
        return;
      }

      const nextVal = Math.max(0, Math.round((goal.currentValue + delta) * 10) / 10);
      const reached = nextVal >= goal.targetValue;
      set({
        goals: state.goals.map((g) =>
          g.id === id
            ? {
                ...g,
                currentValue: nextVal,
                status: reached ? 'completed' : 'active',
              }
            : g
        ),
        bonusXp: reached && goal.status !== 'completed' ? state.bonusXp + 50 : state.bonusXp,
      });
      persist();
      if (reached && goal.status !== 'completed') {
        get().pushToast({ text: `Goal achieved: ${goal.title}!`, xp: 50, tone: 'sage' });
      }
    },

    addMilestone: (goalId, title) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      set((s) => ({
        goals: s.goals.map((g) =>
          g.id === goalId
            ? {
                ...g,
                milestones: [...g.milestones, { id: uid('ms'), title: trimmed, completed: false }],
              }
            : g
        ),
      }));
      persist();
    },

    toggleMilestone: (goalId, milestoneId) => {
      let celebrated = false;
      set((s) => ({
        goals: s.goals.map((g) => {
          if (g.id !== goalId) return g;
          const milestones = g.milestones.map((m) =>
            m.id === milestoneId ? { ...m, completed: !m.completed } : m
          );
          const allDone = milestones.length > 0 && milestones.every((m) => m.completed);
          if (allDone && g.status !== 'completed') celebrated = true;
          return { ...g, milestones, status: allDone ? 'completed' : 'active' };
        }),
        bonusXp: s.bonusXp + 5,
      }));
      persist();
      if (celebrated) {
        get().pushToast({ text: 'All milestones completed!', xp: 50, tone: 'sage' });
      }
    },

    deleteMilestone: (goalId, milestoneId) => {
      const goal = get().goals.find((g) => g.id === goalId);
      if (!goal) return;
      const idx = goal.milestones.findIndex((m) => m.id === milestoneId);
      if (idx === -1) return;
      const removed = goal.milestones[idx];
      set((s) => ({
        goals: s.goals.map((g) =>
          g.id === goalId
            ? { ...g, milestones: g.milestones.filter((m) => m.id !== milestoneId) }
            : g
        ),
      }));
      persist();
      get().pushToast({
        text: `Removed “${removed.title}”`,
        tone: 'rose',
        onUndo: () => {
          set((s) => ({
            goals: s.goals.map((g) => {
              if (g.id !== goalId || g.milestones.some((m) => m.id === removed.id)) return g;
              const next = [...g.milestones];
              next.splice(Math.min(idx, next.length), 0, removed);
              return { ...g, milestones: next };
            }),
          }));
          persist();
        },
      });
    },

    // Books
    addBook: (bookData) => {
      const book: Book = { ...bookData, id: uid('b'), isDemo: false };
      set((s) => ({ books: [book, ...s.books] }));
      persist();
      get().pushToast({ text: `Added “${book.title}” to Library`, tone: 'walnut' });
    },

    updateBook: (id, patch) => {
      const prev = get().books.find((b) => b.id === id);
      set((s) => ({
        books: s.books.map((b) => {
          if (b.id !== id) return b;
          const next = { ...b, ...patch };
          if (next.totalPages > 0 && next.currentPage >= next.totalPages && next.status === 'reading') {
            next.status = 'finished';
            next.finishedDate = next.finishedDate ?? toDateKey();
          }
          return next;
        }),
      }));
      persist();
      if (prev && prev.status !== 'finished' && patch.status === 'finished') {
        get().pushToast({ text: `Finished “${prev.title}”!`, xp: 30, tone: 'sage' });
      }
    },

    deleteBook: (id) => {
      const state = get();
      const idx = state.books.findIndex((b) => b.id === id);
      if (idx === -1) return;
      const removed = state.books[idx];
      set((s) => ({ books: s.books.filter((b) => b.id !== id) }));
      persist();
      get().pushToast({
        text: `Removed “${removed.title}”`,
        tone: 'rose',
        onUndo: () => {
          set((s) => {
            if (s.books.some((b) => b.id === removed.id)) return s;
            const next = [...s.books];
            next.splice(Math.min(idx, next.length), 0, removed);
            return { books: next };
          });
          persist();
        },
      });
    },

    // Mindfulness
    recordMindfulnessSession: (sessionData) => {
      const session: MindfulnessSession = { ...sessionData, id: uid('mind') };
      const state = get();
      const todayKey = session.date;
      const medHabit = state.habits.find((h) => h.linkedKind === 'meditation');
      const nextLogs = { ...state.habitLogs };

      if (medHabit) {
        const day = { ...(nextLogs[todayKey] || {}) };
        const prev = day[medHabit.id]?.value ?? 0;
        const mins = Math.max(1, Math.round(session.durationSeconds / 60));
        const nextVal = prev + mins;
        day[medHabit.id] = {
          value: nextVal,
          completed: nextVal >= medHabit.targetValue || true,
          completedAt: new Date().toISOString(),
        };
        nextLogs[todayKey] = day;
      }

      set({
        mindfulnessLogs: [session, ...state.mindfulnessLogs],
        habitLogs: nextLogs,
        bonusXp: state.bonusXp + 15,
      });
      persist();
      get().pushToast({ text: 'Breathing session complete', xp: 15, tone: 'lavender' });
    },

    deleteMindfulnessSession: (id) => {
      const state = get();
      const idx = state.mindfulnessLogs.findIndex((m) => m.id === id);
      if (idx === -1) return;
      const removed = state.mindfulnessLogs[idx];
      set((s) => ({ mindfulnessLogs: s.mindfulnessLogs.filter((m) => m.id !== id) }));
      persist();
      get().pushToast({
        text: 'Deleted breathing session',
        tone: 'rose',
        onUndo: () => {
          set((s) => {
            if (s.mindfulnessLogs.some((m) => m.id === removed.id)) return s;
            const next = [...s.mindfulnessLogs];
            next.splice(Math.min(idx, next.length), 0, removed);
            return { mindfulnessLogs: next };
          });
          persist();
        },
      });
    },

    // Reflections
    setReflection: (dateKey, patch) => {
      set((s) => {
        const current = s.reflections[dateKey] || {
          gratitude: '',
          highlight: '',
          notes: '',
        };
        return {
          reflections: {
            ...s.reflections,
            [dateKey]: {
              ...current,
              ...patch,
            },
          },
        };
      });
      persist();
    },

    clearReflection: (dateKey) => {
      const prev = get().reflections[dateKey];
      if (!prev) return;
      set((s) => {
        const next = { ...s.reflections };
        delete next[dateKey];
        return { reflections: next };
      });
      persist();
      get().pushToast({
        text: 'Cleared daily reflection',
        tone: 'rose',
        onUndo: () => {
          set((s) => ({ reflections: { ...s.reflections, [dateKey]: prev } }));
          persist();
        },
      });
    },

    // Onboarding & Settings
    completeOnboarding: (displayName) => {
      const cleaned = displayName.trim();
      if (!cleaned) return;
      set((s) => ({
        hasCompletedOnboarding: true,
        settings: {
          ...s.settings,
          displayName: cleaned,
        },
      }));
      persist();
      get().pushToast({ text: `Welcome to Meadow, ${cleaned}!`, tone: 'sage' });
    },

    updateSettings: (patch) => {
      set((s) => ({
        settings: {
          ...s.settings,
          ...patch,
          notifications: {
            ...s.settings.notifications,
            ...(patch.notifications || {}),
          },
          widgets: {
            ...s.settings.widgets,
            ...(patch.widgets || {}),
          },
        },
      }));
      persist();
    },

    toggleWidget: (widgetKey) => {
      set((s) => ({
        settings: {
          ...s.settings,
          widgets: {
            ...s.settings.widgets,
            [widgetKey]: !s.settings.widgets[widgetKey],
          },
        },
      }));
      persist();
    },

    resetDemoData: () => {
      const seed = createSeedData();
      const currentName = get().settings.displayName.trim();
      const next: MeadowDataSnapshot = {
        ...seed,
        hasCompletedOnboarding: true,
        settings: {
          ...seed.settings,
          displayName: currentName || 'Friend',
        },
      };
      set({ ...next });
      localStorageAdapter.save(next);
      get().pushToast({ text: 'Demo sanctuary loaded', tone: 'sage' });
    },

    clearAllData: () => {
      const blank = createBlankData();
      localStorageAdapter.clear();
      set({ ...blank, activeRoute: 'dashboard', sidebarExpanded: false, quickAddOpen: false });
      get().pushToast({ text: 'All stored data removed', tone: 'walnut' });
    },

    exportDataJson: () => localStorageAdapter.exportJson(extractSnapshot(get())),

    importDataJson: (raw) => {
      try {
        const parsed = localStorageAdapter.importJson(raw);
        const importedName = (parsed.settings?.displayName || '').trim();
        set({
          ...createBlankData(),
          ...parsed,
          hasCompletedOnboarding: Boolean(importedName),
          settings: {
            ...DEFAULT_SETTINGS,
            ...parsed.settings,
            displayName: importedName,
            notifications: { ...DEFAULT_SETTINGS.notifications, ...parsed.settings.notifications },
            widgets: { ...DEFAULT_SETTINGS.widgets, ...parsed.settings.widgets },
          },
        });
        persist();
        get().pushToast({ text: 'Backup imported successfully', tone: 'sage' });
        return { ok: true, message: 'Backup imported successfully.' };
      } catch (err) {
        return { ok: false, message: err instanceof Error ? err.message : 'Failed to parse JSON.' };
      }
    },
  };
});
