import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ToastStack } from './components/common/ToastStack';
import { AppShell } from './components/layout/AppShell';
import { WelcomeScreen } from './components/onboarding/WelcomeScreen';
import { BookFormModal } from './components/modals/BookFormModal';
import { EventFormModal } from './components/modals/EventFormModal';
import { GoalFormModal } from './components/modals/GoalFormModal';
import { HabitFormModal } from './components/modals/HabitFormModal';
import { QuickAddModal } from './components/modals/QuickAddModal';
import { CalendarPage } from './pages/Calendar';
import { Dashboard } from './pages/Dashboard';
import { GardenPage } from './pages/Garden';
import { GoalsPage } from './pages/Goals';
import { HabitsPage } from './pages/Habits';
import { InsightsPage } from './pages/Insights';
import { LibraryPage } from './pages/Library';
import { LifeBalancePage } from './pages/LifeBalance';
import { MindfulnessPage } from './pages/Mindfulness';
import { PlannerPage } from './pages/Planner';
import { SettingsPage } from './pages/Settings';
import { useMeadowStore } from './store/useMeadowStore';
import type { Book, CalendarEvent, Goal, Habit } from './types';

export function App() {
  const activeRoute = useMeadowStore((s) => s.activeRoute);
  const theme = useMeadowStore((s) => s.settings.theme);
  const hasCompletedOnboarding = useMeadowStore((s) => s.hasCompletedOnboarding);

  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [eventDefaultDate, setEventDefaultDate] = useState<string | undefined>(undefined);

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const openAddHabit = () => {
    setEditingHabit(null);
    setHabitModalOpen(true);
  };
  const openEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setHabitModalOpen(true);
  };

  const openAddEvent = (date?: string) => {
    setEditingEvent(null);
    setEventDefaultDate(date);
    setEventModalOpen(true);
  };
  const openEditEvent = (ev: CalendarEvent) => {
    setEditingEvent(ev);
    setEventDefaultDate(ev.date);
    setEventModalOpen(true);
  };

  const openAddGoal = () => {
    setEditingGoal(null);
    setGoalModalOpen(true);
  };
  const openEditGoal = (g: Goal) => {
    setEditingGoal(g);
    setGoalModalOpen(true);
  };

  const openAddBook = () => {
    setEditingBook(null);
    setBookModalOpen(true);
  };
  const openEditBook = (b: Book) => {
    setEditingBook(b);
    setBookModalOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      {!hasCompletedOnboarding ? (
        <WelcomeScreen />
      ) : (
        <>
          <AppShell onQuickAdd={() => setQuickAddOpen(true)}>
            {activeRoute === 'dashboard' && (
              <Dashboard
                onAddHabit={openAddHabit}
                onEditHabit={openEditHabit}
                onAddEvent={() => openAddEvent()}
                onEditEvent={openEditEvent}
                onAddBook={openAddBook}
                onEditBook={openEditBook}
              />
            )}
            {activeRoute === 'habits' && (
              <HabitsPage onAddHabit={openAddHabit} onEditHabit={openEditHabit} />
            )}
            {activeRoute === 'planner' && <PlannerPage />}
            {activeRoute === 'calendar' && (
              <CalendarPage onAddEvent={openAddEvent} onEditEvent={openEditEvent} />
            )}
            {activeRoute === 'goals' && (
              <GoalsPage onAddGoal={openAddGoal} onEditGoal={openEditGoal} />
            )}
            {activeRoute === 'library' && (
              <LibraryPage onAddBook={openAddBook} onEditBook={openEditBook} />
            )}
            {activeRoute === 'garden' && <GardenPage />}
            {activeRoute === 'balance' && <LifeBalancePage />}
            {activeRoute === 'mindfulness' && <MindfulnessPage />}
            {activeRoute === 'insights' && <InsightsPage />}
            {activeRoute === 'settings' && <SettingsPage />}
          </AppShell>

          <QuickAddModal
            open={quickAddOpen}
            onClose={() => setQuickAddOpen(false)}
            onOpenHabit={openAddHabit}
            onOpenEvent={() => openAddEvent()}
            onOpenGoal={openAddGoal}
            onOpenBook={openAddBook}
          />
          <HabitFormModal
            open={habitModalOpen}
            onClose={() => setHabitModalOpen(false)}
            editingHabit={editingHabit}
          />
          <EventFormModal
            open={eventModalOpen}
            onClose={() => setEventModalOpen(false)}
            editingEvent={editingEvent}
            defaultDate={eventDefaultDate}
          />
          <GoalFormModal
            open={goalModalOpen}
            onClose={() => setGoalModalOpen(false)}
            editingGoal={editingGoal}
          />
          <BookFormModal
            open={bookModalOpen}
            onClose={() => setBookModalOpen(false)}
            editingBook={editingBook}
          />
        </>
      )}
      <ToastStack />
    </MotionConfig>
  );
}

export default App;
