import { subDays } from 'date-fns';
import type {
  Book,
  Goal,
  Habit,
  HabitLogEntry,
  LifeCategory,
  Pillar,
} from '../types';
import { toDateKey } from './date';

export const CATEGORY_META: Record<
  LifeCategory,
  { label: string; pillar: Pillar; color: string; softBg: string; description: string }
> = {
  health: {
    label: 'Health',
    pillar: 'body',
    color: '#5280A8',
    softBg: '#E6EFF6',
    description: 'Hydration, sleep quality, skincare & restorative care',
  },
  fitness: {
    label: 'Fitness',
    pillar: 'body',
    color: '#C88267',
    softBg: '#F6E8E1',
    description: 'Movement, strength training, walks & daily steps',
  },
  mental_wellbeing: {
    label: 'Mental Wellbeing',
    pillar: 'mind',
    color: '#8783B8',
    softBg: '#ECEBF5',
    description: 'Meditation, journaling, breathwork & emotional calm',
  },
  learning: {
    label: 'Learning',
    pillar: 'mind',
    color: '#739578',
    softBg: '#E6F0E8',
    description: 'Reading, languages, courses & expanding curiosity',
  },
  personal_development: {
    label: 'Personal Development',
    pillar: 'mind',
    color: '#A98FB8',
    softBg: '#F0EAF4',
    description: 'Mindful routines, tidy spaces & self-growth rituals',
  },
  career: {
    label: 'Career',
    pillar: 'life',
    color: '#6C849A',
    softBg: '#E9EEF2',
    description: 'Deep work, creative projects & focused execution',
  },
  relationships: {
    label: 'Relationships',
    pillar: 'life',
    color: '#C48394',
    softBg: '#F5E7EB',
    description: 'Calling family, quality time & community warmth',
  },
  finance: {
    label: 'Finance',
    pillar: 'life',
    color: '#B89C63',
    softBg: '#F4EFE1',
    description: 'Intentional spending, savings & financial calm',
  },
};

export const PILLAR_META: Record<Pillar, { label: string; color: string; categories: LifeCategory[] }> = {
  body: { label: 'Body', color: '#C88267', categories: ['health', 'fitness'] },
  mind: { label: 'Mind', color: '#8783B8', categories: ['mental_wellbeing', 'learning', 'personal_development'] },
  life: { label: 'Life', color: '#B89C63', categories: ['career', 'relationships', 'finance'] },
};

export interface GardenStage {
  stage: number;
  name: string;
  minXp: number;
  maxXp: number;
  description: string;
  milestoneLabel: string;
}

export const GARDEN_STAGES: GardenStage[] = [
  {
    stage: 1,
    name: 'Seed',
    minXp: 0,
    maxXp: 800,
    description: 'Quiet soil, ready with intention. Every habit plants something enduring.',
    milestoneLabel: 'First roots planted',
  },
  {
    stage: 2,
    name: 'Sprout',
    minXp: 800,
    maxXp: 2500,
    description: 'Fresh shoots push toward morning light as your early rhythm settles.',
    milestoneLabel: 'Consistent rhythm emerging',
  },
  {
    stage: 3,
    name: 'Small Plant',
    minXp: 2500,
    maxXp: 6500,
    description: 'Tender leaves unfurl around your garden bed, nourished by daily care.',
    milestoneLabel: 'Strong stems & daily flow',
  },
  {
    stage: 4,
    name: 'Growing Tree',
    minXp: 6500,
    maxXp: 13500,
    description: 'Branches reach wider each week, shading wildflowers and quiet paths.',
    milestoneLabel: 'Canopy taking shape',
  },
  {
    stage: 5,
    name: 'Mature Tree',
    minXp: 13500,
    maxXp: 24500,
    description: 'Deep roots steady the grove; petals drift softly across the meadow.',
    milestoneLabel: 'Deeply rooted practice',
  },
  {
    stage: 6,
    name: 'Blooming Garden',
    minXp: 24500,
    maxXp: 35000,
    description: 'A thriving sanctuary in full blossom — built one calm day at a time.',
    milestoneLabel: 'Full orchard in bloom',
  },
];

export function computeHabitStreak(
  habitId: string,
  habitLogs: Record<string, Record<string, HabitLogEntry>>,
  referenceDate: Date = new Date()
): number {
  const todayKey = toDateKey(referenceDate);
  let streak = 0;
  let cursor = referenceDate;

  // Allow today to be incomplete without breaking streak up to yesterday
  if (!habitLogs[todayKey]?.[habitId]?.completed) {
    cursor = subDays(referenceDate, 1);
  }

  for (let i = 0; i < 400; i++) {
    const key = toDateKey(cursor);
    if (habitLogs[key]?.[habitId]?.completed) {
      streak++;
      cursor = subDays(cursor, 1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeHabitBestStreak(
  habitId: string,
  habitLogs: Record<string, Record<string, HabitLogEntry>>
): number {
  const dates = Object.keys(habitLogs).sort();
  let best = 0;
  let run = 0;
  let prevTime: number | null = null;

  for (const d of dates) {
    if (!habitLogs[d]?.[habitId]?.completed) continue;
    const t = new Date(`${d}T12:00:00`).getTime();
    if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
      run++;
    } else {
      run = 1;
    }
    prevTime = t;
    if (run > best) best = run;
  }
  return best;
}

export function computeGlobalStreak(
  habits: Habit[],
  habitLogs: Record<string, Record<string, HabitLogEntry>>,
  referenceDate: Date = new Date()
): number {
  if (habits.length === 0) return 0;
  let streak = 0;
  let cursor = referenceDate;
  const todayKey = toDateKey(referenceDate);

  const hasAnyCompletedOn = (key: string) =>
    habits.some((h) => habitLogs[key]?.[h.id]?.completed);

  if (!hasAnyCompletedOn(todayKey)) {
    cursor = subDays(referenceDate, 1);
  }

  for (let i = 0; i < 400; i++) {
    const key = toDateKey(cursor);
    if (hasAnyCompletedOn(key)) {
      streak++;
      cursor = subDays(cursor, 1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeTotalXp(
  habits: Habit[],
  habitLogs: Record<string, Record<string, HabitLogEntry>>,
  bonusXp: number
): number {
  const habitMap = new Map(habits.map((h) => [h.id, h]));
  let total = bonusXp;
  for (const dateKey of Object.keys(habitLogs)) {
    const day = habitLogs[dateKey];
    for (const habitId of Object.keys(day)) {
      const entry = day[habitId];
      const habit = habitMap.get(habitId);
      if (!habit) continue;
      if (entry.completed) {
        total += habit.xpReward;
      } else if (entry.value > 0 && habit.targetValue > 0) {
        total += Math.round((entry.value / habit.targetValue) * habit.xpReward * 0.4);
      }
    }
  }
  return total;
}

export function computeTodayXp(
  habits: Habit[],
  habitLogs: Record<string, Record<string, HabitLogEntry>>,
  dateKey: string
): number {
  const day = habitLogs[dateKey] || {};
  let sum = 0;
  for (const h of habits) {
    const e = day[h.id];
    if (!e) continue;
    if (e.completed) sum += h.xpReward;
    else if (e.value > 0 && h.targetValue > 0) {
      sum += Math.round((e.value / h.targetValue) * h.xpReward * 0.4);
    }
  }
  return sum;
}

export function computeGardenProgress(totalXp: number) {
  const levelSize = 2500;
  const level = Math.max(1, Math.floor(totalXp / levelSize) + 1);
  const xpIntoLevel = totalXp % levelSize;
  const xpToNextLevel = levelSize - xpIntoLevel;

  let currentStage = GARDEN_STAGES[0];
  for (const s of GARDEN_STAGES) {
    if (totalXp >= s.minXp) currentStage = s;
  }
  const nextStage = GARDEN_STAGES.find((s) => s.stage === currentStage.stage + 1) ?? null;
  const stageSpan = nextStage ? nextStage.minXp - currentStage.minXp : currentStage.maxXp - currentStage.minXp;
  const stageProgressPct = nextStage
    ? Math.min(100, Math.round(((totalXp - currentStage.minXp) / stageSpan) * 100))
    : 100;
  const xpUntilNextStage = nextStage ? Math.max(0, nextStage.minXp - totalXp) : 0;

  return {
    totalXp,
    level,
    xpIntoLevel,
    xpToNextLevel,
    levelSize,
    currentStage,
    nextStage,
    stageProgressPct,
    xpUntilNextStage,
  };
}

export function computeGoalProgress(
  goal: Goal,
  habitLogs: Record<string, Record<string, HabitLogEntry>>,
  books: Book[]
): { current: number; target: number; pct: number; autoLabel?: string } {
  if (goal.progressMode === 'milestones') {
    const total = goal.milestones.length;
    const done = goal.milestones.filter((m) => m.completed).length;
    const pct = total === 0 ? (goal.status === 'completed' ? 100 : 0) : Math.round((done / total) * 100);
    return { current: done, target: total, pct };
  }

  if (goal.progressMode === 'auto_books') {
    const finished = books.filter((b) => b.status === 'finished').length;
    const target = Math.max(1, goal.targetValue);
    return {
      current: finished,
      target,
      pct: Math.min(100, Math.round((finished / target) * 100)),
      autoLabel: 'Counting finished books automatically',
    };
  }

  if (goal.progressMode === 'auto_habit' && goal.linkedHabitId) {
    let completedCount = 0;
    let totalMinutes = 0;
    for (const dateKey of Object.keys(habitLogs)) {
      const entry = habitLogs[dateKey]?.[goal.linkedHabitId];
      if (!entry) continue;
      if (entry.completed) completedCount++;
      if (goal.unit.toLowerCase().includes('hour')) {
        totalMinutes += entry.value;
      }
    }
    const rawCurrent = goal.unit.toLowerCase().includes('hour')
      ? Math.round((goal.currentValue + totalMinutes / 60) * 10) / 10
      : completedCount;
    const target = Math.max(1, goal.targetValue);
    return {
      current: rawCurrent,
      target,
      pct: Math.min(100, Math.round((rawCurrent / target) * 100)),
      autoLabel: 'Linked to habit logs automatically',
    };
  }

  const target = Math.max(1, goal.targetValue);
  const current = Math.max(0, goal.currentValue);
  return {
    current,
    target,
    pct: Math.min(100, Math.round((current / target) * 100)),
  };
}

export interface CategoryScore {
  category: LifeCategory;
  label: string;
  pillar: Pillar;
  color: string;
  softBg: string;
  score: number; // 0..100
  completedUnits: number;
  targetUnits: number;
  habitCount: number;
  goalCount: number;
  formulaText: string;
}

export function computeLifeBalance(
  habits: Habit[],
  habitLogs: Record<string, Record<string, HabitLogEntry>>,
  goals: Goal[],
  books: Book[],
  dateKey: string
): {
  overall: number;
  pillars: { pillar: Pillar; label: string; color: string; score: number }[];
  categories: CategoryScore[];
} {
  // Look at last 7 days rolling window for habits so Balance reflects genuine recent consistency
  const endDate = new Date(`${dateKey}T12:00:00`);
  const windowDates = Array.from({ length: 7 }, (_, i) => toDateKey(subDays(endDate, 6 - i)));

  const categories: CategoryScore[] = (Object.keys(CATEGORY_META) as LifeCategory[]).map((cat) => {
    const meta = CATEGORY_META[cat];
    const catHabits = habits.filter((h) => h.category === cat);
    const catGoals = goals.filter((g) => g.lifeCategory === cat);

    let completedUnits = 0;
    let targetUnits = 0;

    for (const h of catHabits) {
      if (h.frequency === 'weekly') {
        const doneThisWeek = windowDates.filter((d) => habitLogs[d]?.[h.id]?.completed).length;
        completedUnits += Math.min(h.weeklyTarget, doneThisWeek);
        targetUnits += h.weeklyTarget;
      } else {
        targetUnits += windowDates.length;
        for (const d of windowDates) {
          const e = habitLogs[d]?.[h.id];
          if (e?.completed) completedUnits += 1;
          else if (e && h.targetValue > 0 && e.value > 0) {
            completedUnits += Math.min(1, e.value / h.targetValue);
          }
        }
      }
    }

    // Include linked goals as weighted activity units (worth 3 units each)
    for (const g of catGoals) {
      const { pct } = computeGoalProgress(g, habitLogs, books);
      targetUnits += 3;
      completedUnits += (pct / 100) * 3;
    }

    const score = targetUnits === 0 ? 0 : Math.min(100, Math.round((completedUnits / targetUnits) * 100));
    const roundedCompleted = Math.round(completedUnits * 10) / 10;

    return {
      category: cat,
      label: meta.label,
      pillar: meta.pillar,
      color: meta.color,
      softBg: meta.softBg,
      score,
      completedUnits: roundedCompleted,
      targetUnits,
      habitCount: catHabits.length,
      goalCount: catGoals.length,
      formulaText:
        targetUnits === 0
          ? 'No active habits or goals assigned'
          : `${roundedCompleted} / ${targetUnits} units (7-day habits + goal weight)`,
    };
  });

  const pillars = (Object.keys(PILLAR_META) as Pillar[]).map((p) => {
    const meta = PILLAR_META[p];
    const items = categories.filter((c) => c.pillar === p && c.targetUnits > 0);
    const totalW = items.reduce((s, i) => s + i.targetUnits, 0);
    const doneW = items.reduce((s, i) => s + i.completedUnits, 0);
    const score = totalW === 0 ? 0 : Math.min(100, Math.round((doneW / totalW) * 100));
    return { pillar: p, label: meta.label, color: meta.color, score };
  });

  const activePillars = pillars.filter((p) => p.score >= 0);
  const activeCatTotals = categories.filter((c) => c.targetUnits > 0);
  const overall =
    activeCatTotals.length === 0
      ? 0
      : Math.round(activePillars.reduce((s, p) => s + p.score, 0) / activePillars.length);

  return { overall, pillars, categories };
}

export function formatDurationCompact(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
