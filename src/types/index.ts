export type NavRoute =
  | 'dashboard'
  | 'habits'
  | 'planner'
  | 'calendar'
  | 'goals'
  | 'library'
  | 'garden'
  | 'balance'
  | 'mindfulness'
  | 'insights'
  | 'settings';

export type Pillar = 'body' | 'mind' | 'life';

export type LifeCategory =
  | 'health'
  | 'fitness'
  | 'learning'
  | 'career'
  | 'relationships'
  | 'mental_wellbeing'
  | 'personal_development'
  | 'finance';

export type GoalCategory =
  | 'personal'
  | 'academic'
  | 'career'
  | 'health'
  | 'financial'
  | 'learning';

export type FlowerVariant =
  | 'daisy'
  | 'anemone'
  | 'lavender'
  | 'tulip'
  | 'cosmos'
  | 'poppy'
  | 'marigold'
  | 'bluebell';

export type HabitIconName =
  | 'droplets'
  | 'dumbbell'
  | 'moon'
  | 'wind'
  | 'book'
  | 'laptop'
  | 'sparkles'
  | 'piggy'
  | 'phone'
  | 'activity'
  | 'pen'
  | 'languages'
  | 'sun'
  | 'heart'
  | 'leaf'
  | 'coffee';

export type LinkedHabitKind =
  | 'water'
  | 'sleep'
  | 'read'
  | 'meditation'
  | 'language'
  | 'steps'
  | null;

export interface Habit {
  id: string;
  name: string;
  description: string;
  iconName: HabitIconName;
  category: LifeCategory;
  frequency: 'daily' | 'weekly';
  weeklyTarget: number;
  targetType: 'check' | 'count' | 'duration';
  targetValue: number;
  stepValue: number;
  unit: string;
  accentColor: string;
  tintBg: string;
  waveColor: string;
  flowerVariant: FlowerVariant;
  flowerColor: string;
  linkedKind: LinkedHabitKind;
  xpReward: number;
  createdAt: string;
  isDemo?: boolean;
}

export interface HabitLogEntry {
  value: number;
  completed: boolean;
  completedAt?: string;
}

export interface MoodEntry {
  mood: 1 | 2 | 3 | 4 | 5;
  energy: number; // 0..100
  note?: string;
}

export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  completed: boolean;
  isTopThree?: boolean;
  topThreeOrder?: number;
  category?: LifeCategory;
  isDemo?: boolean;
}

export type EventType =
  | 'work'
  | 'study'
  | 'personal'
  | 'fitness'
  | 'appointment'
  | 'other';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  allDay?: boolean;
  type: EventType;
  color: string;
  completed: boolean;
  isReminder?: boolean;
  isDemo?: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  category: GoalCategory;
  lifeCategory: LifeCategory;
  startDate: string;
  targetDate: string;
  progressMode: 'counter' | 'milestones' | 'auto_habit' | 'auto_books';
  currentValue: number;
  targetValue: number;
  unit: string;
  unitPrefix?: string;
  linkedHabitId?: string;
  color: string;
  iconName: 'leaf' | 'book' | 'rocket' | 'languages' | 'piggy' | 'heart' | 'target' | 'star';
  milestones: Milestone[];
  status: 'active' | 'completed';
  isDemo?: boolean;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  status: 'reading' | 'finished' | 'want';
  spineColor: string;
  accentColor: string;
  heightPct: number; // 78..100
  finishedDate?: string;
  rating?: number;
  notes?: string;
  isDemo?: boolean;
}

export interface MindfulnessSession {
  id: string;
  date: string; // YYYY-MM-DD
  completedAt: string;
  durationSeconds: number;
  cycles: number;
  pattern: '4-4-6' | '4-4-4-4' | '4-7-8';
}

export interface DailyReflection {
  gratitude: string;
  highlight: string;
  notes: string;
}

export type TimeOfDay = 'dawn' | 'morning' | 'afternoon' | 'night';

export interface DashboardWidgetsConfig {
  habits: boolean;
  water: boolean;
  mood: boolean;
  topThree: boolean;
  schedule: boolean;
  library: boolean;
  sleep: boolean;
  orchard: boolean;
  breathe: boolean;
  balance: boolean;
  consistency: boolean;
}

export interface UserSettings {
  displayName: string;
  avatarType: 'illustrated' | 'initials' | 'upload';
  avatarDataUrl?: string;
  theme: 'light' | 'dark';
  timeOfDayOverride: 'auto' | TimeOfDay;
  waterGoal: number;
  glassSizeMl: number;
  sleepGoal: number;
  yearlyReadingGoal: number;
  weekStart: 'monday' | 'sunday';
  timeFormat: '12h' | '24h';
  notifications: {
    habitReminders: boolean;
    hydrationNudges: boolean;
    bedtimeReminder: boolean;
    weeklySummary: boolean;
  };
  widgets: DashboardWidgetsConfig;
  streakFreezes: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  subtext?: string;
  tone?: 'sage' | 'walnut' | 'water' | 'lavender' | 'rose';
  xp?: number;
  onUndo?: () => void;
}

export interface MeadowDataSnapshot {
  version: number;
  habits: Habit[];
  habitLogs: Record<string, Record<string, HabitLogEntry>>;
  hydrationLogs: Record<string, number>;
  sleepLogs: Record<string, number>;
  moodLogs: Record<string, MoodEntry>;
  tasks: TaskItem[];
  events: CalendarEvent[];
  goals: Goal[];
  books: Book[];
  mindfulnessLogs: MindfulnessSession[];
  reflections: Record<string, DailyReflection>;
  bonusXp: number;
  settings: UserSettings;
  hasDemoData: boolean;
  hasCompletedOnboarding: boolean;
}
