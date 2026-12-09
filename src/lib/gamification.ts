import type { AppState, DailyQuest, LevelName, ReviewItem } from '../types';

export interface LevelInfo {
  name: LevelName;
  minXp: number;
  nextXp: number | null;
  index: number;
}

export const LEVELS: LevelInfo[] = [
  { name: 'Rookie', minXp: 0, nextXp: 150, index: 0 },
  { name: 'Learner', minXp: 150, nextXp: 400, index: 1 },
  { name: 'Solver', minXp: 400, nextXp: 800, index: 2 },
  { name: 'Strategist', minXp: 800, nextXp: 1400, index: 3 },
  { name: 'Ace', minXp: 1400, nextXp: 2200, index: 4 },
  { name: 'Topnotcher', minXp: 2200, nextXp: null, index: 5 },
];

export function getLevelInfo(xp: number): {
  level: LevelInfo;
  progressPct: number;
  xpIntoLevel: number;
  xpForNext: number;
} {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.minXp) {
      current = lvl;
    }
  }
  if (current.nextXp === null) {
    return {
      level: current,
      progressPct: 100,
      xpIntoLevel: xp - current.minXp,
      xpForNext: 0,
    };
  }
  const span = current.nextXp - current.minXp;
  const into = xp - current.minXp;
  return {
    level: current,
    progressPct: Math.min(100, Math.round((into / span) * 100)),
    xpIntoLevel: into,
    xpForNext: current.nextXp - xp,
  };
}

export function getComboMultiplier(consecutiveCorrect: number): number {
  if (consecutiveCorrect >= 5) return 3;
  if (consecutiveCorrect >= 3) return 2;
  return 1;
}

export function calculateQuestionXp(
  isCorrect: boolean,
  usedHints: boolean,
  consecutiveCorrect: number
): number {
  if (!isCorrect) return 0;
  const base = 10;
  const noHintBonus = usedHints ? 0 : 5;
  const mult = getComboMultiplier(consecutiveCorrect);
  return base * mult + noHintBonus;
}

export function todayIso(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return todayIso(dt);
}

export function daysBetweenIso(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  const da = Date.UTC(ay, am - 1, ad);
  const db = Date.UTC(by, bm - 1, bd);
  return Math.round((db - da) / 86400000);
}

export function getIsoWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export const REVIEW_INTERVALS = [1, 3, 7] as const;

export function scheduleNextReview(
  existing: ReviewItem | undefined,
  questionId: string,
  category: ReviewItem['category'],
  topic: string,
  wasCorrect: boolean,
  today = todayIso()
): ReviewItem | null {
  if (!wasCorrect) {
    return {
      questionId,
      category,
      topic,
      stage: 0,
      nextReviewAt: addDaysIso(today, REVIEW_INTERVALS[0]),
      missedCount: (existing?.missedCount ?? 0) + 1,
      lastMissedAt: today,
    };
  }
  if (!existing) return null;
  if (existing.stage >= 2) {
    // Graduated after 1, 3, 7 days!
    return null;
  }
  const nextStage = (existing.stage + 1) as 1 | 2;
  return {
    ...existing,
    stage: nextStage,
    nextReviewAt: addDaysIso(today, REVIEW_INTERVALS[nextStage]),
  };
}

export function createDailyQuests(): DailyQuest[] {
  return [
    {
      id: 'quest-num-5',
      title: 'Answer 5 Numerical questions',
      type: 'numerical',
      target: 5,
      progress: 0,
      completed: false,
      rewardClaimed: false,
    },
    {
      id: 'quest-review-1',
      title: 'Complete 1 Review round',
      type: 'review',
      target: 1,
      progress: 0,
      completed: false,
      rewardClaimed: false,
    },
    {
      id: 'quest-no-hints-1',
      title: 'Finish 1 round without hints',
      type: 'no-hints',
      target: 1,
      progress: 0,
      completed: false,
      rewardClaimed: false,
    },
  ];
}

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'teal';

export type BadgeIconName =
  | 'percent'
  | 'scale'
  | 'brain'
  | 'bookOpen'
  | 'clipboardCheck'
  | 'flame'
  | 'swords'
  | 'star'
  | 'calculator'
  | 'shieldCheck'
  | 'trophy'
  | 'sparkles'
  | 'bookCheck'
  | 'compass'
  | 'crown'
  | 'award';

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: BadgeIconName;
  tier: BadgeTier;
  getProgress?: (state: AppState) => { current: number; target: number };
}

function getTotalAttempted(s: AppState): number {
  return (
    s.categoryStats.numerical.attempted +
    s.categoryStats.verbal.attempted +
    s.categoryStats.analytical.attempted +
    s.categoryStats['general-info'].attempted
  );
}

function getCategoriesPracticed5(s: AppState): number {
  return (['numerical', 'verbal', 'analytical', 'general-info'] as const).filter(
    (c) => s.categoryStats[c].attempted >= 5
  ).length;
}

export const BADGE_DEFS: BadgeDef[] = [
  {
    id: 'percentage-pro',
    name: 'Percentage Pro',
    description: 'Reach 90%+ accuracy over at least 20 Percentage questions',
    icon: 'percent',
    tier: 'gold',
    getProgress: (s) => ({ current: Math.min(20, s.topicStats['numerical:Percentage']?.attempted ?? 0), target: 20 }),
  },
  {
    id: 'constitution-scholar',
    name: 'Constitution Scholar',
    description: 'Answer 10+ 1987 Constitution questions at 80%+ accuracy',
    icon: 'scale',
    tier: 'teal',
    getProgress: (s) => ({ current: Math.min(10, s.topicStats['general-info:1987 Constitution']?.attempted ?? 0), target: 10 }),
  },
  {
    id: 'logic-master',
    name: 'Logic Master',
    description: 'Answer 10+ Analytical questions at 80%+ accuracy',
    icon: 'brain',
    tier: 'teal',
    getProgress: (s) => ({ current: Math.min(10, s.categoryStats.analytical.attempted), target: 10 }),
  },
  {
    id: 'verbal-ace',
    name: 'Verbal Ace',
    description: 'Answer 10+ Verbal questions at 80%+ accuracy',
    icon: 'bookOpen',
    tier: 'teal',
    getProgress: (s) => ({ current: Math.min(10, s.categoryStats.verbal.attempted), target: 10 }),
  },
  {
    id: 'first-mock',
    name: 'First Mock',
    description: 'Complete your first Mixed Mock Exam',
    icon: 'clipboardCheck',
    tier: 'bronze',
    getProgress: (s) => ({ current: s.testHistory.some((t) => t.mode === 'mock') ? 1 : 0, target: 1 }),
  },
  {
    id: 'streak-7',
    name: '7-Day Streak',
    description: 'Practice 10+ questions for 7 consecutive days',
    icon: 'flame',
    tier: 'silver',
    getProgress: (s) => ({ current: Math.min(7, Math.max(s.streak.current, s.streak.longest)), target: 7 }),
  },
  {
    id: 'boss-slayer',
    name: 'Boss Slayer',
    description: 'Pass a timed 10-question Category Boss Round (80%+)',
    icon: 'swords',
    tier: 'gold',
    getProgress: (s) => ({ current: s.testHistory.some((t) => t.mode === 'boss' && t.pct >= 80) ? 1 : 0, target: 1 }),
  },
  {
    id: 'topic-master',
    name: 'Gold Star Scholar',
    description: 'Earn 90%+ on any topic practice round',
    icon: 'star',
    tier: 'gold',
    getProgress: (s) => ({ current: Object.values(s.topicStats).some((t) => t.bestScorePct >= 90) ? 1 : 0, target: 1 }),
  },
  {
    id: 'numerical-ninja',
    name: 'Numerical Ninja',
    description: 'Answer 15+ Numerical questions at 80%+ accuracy',
    icon: 'calculator',
    tier: 'teal',
    getProgress: (s) => ({ current: Math.min(15, s.categoryStats.numerical.attempted), target: 15 }),
  },
  {
    id: 'ethics-pro',
    name: 'RA 6713 Ethics Pro',
    description: 'Answer 5+ RA 6713 questions at 80%+ accuracy',
    icon: 'shieldCheck',
    tier: 'silver',
    getProgress: (s) => ({ current: Math.min(5, s.topicStats['general-info:RA 6713']?.attempted ?? 0), target: 5 }),
  },
  {
    id: 'realism-ready',
    name: 'Realism Ready',
    description: 'Complete a Realism Mock Test',
    icon: 'crown',
    tier: 'gold',
    getProgress: (s) => ({
      current: s.testHistory.some((t) => t.label.toLowerCase().includes('realism')) ? 1 : 0,
      target: 1,
    }),
  },
  {
    id: 'passing-club',
    name: '80% Passing Club',
    description: 'Score 80%+ on any Mixed Mock or Realism Test',
    icon: 'trophy',
    tier: 'gold',
    getProgress: (s) => ({
      current: s.testHistory.some((t) => t.mode === 'mock' && t.pct >= 80) ? 1 : 0,
      target: 1,
    }),
  },
  {
    id: 'century-club',
    name: 'Century Club',
    description: 'Answer 100 total questions across all categories',
    icon: 'sparkles',
    tier: 'silver',
    getProgress: (s) => ({ current: Math.min(100, getTotalAttempted(s)), target: 100 }),
  },
  {
    id: 'streak-14',
    name: '14-Day Unstoppable',
    description: 'Maintain a 14-day daily study streak',
    icon: 'flame',
    tier: 'gold',
    getProgress: (s) => ({ current: Math.min(14, Math.max(s.streak.current, s.streak.longest)), target: 14 }),
  },
  {
    id: 'mistake-fixer',
    name: 'Mistake Fixer',
    description: 'Save 5 personal notes in your Mistake Notebook',
    icon: 'bookCheck',
    tier: 'bronze',
    getProgress: (s) => ({ current: Math.min(5, Object.keys(s.mistakeNotes || {}).length), target: 5 }),
  },
  {
    id: 'all-rounder',
    name: 'All-Rounder',
    description: 'Practice at least 5 questions in all 4 CSE categories',
    icon: 'compass',
    tier: 'teal',
    getProgress: (s) => ({ current: getCategoriesPracticed5(s), target: 4 }),
  },
];

export function evaluateNewBadges(state: AppState): string[] {
  const earned = new Set(state.badges);

  const pctStats = state.topicStats['numerical:Percentage'];
  if (pctStats && pctStats.attempted >= 20 && pctStats.correct / pctStats.attempted >= 0.9) {
    earned.add('percentage-pro');
  }

  const constStats = state.topicStats['general-info:1987 Constitution'];
  if (constStats && constStats.attempted >= 10 && constStats.correct / constStats.attempted >= 0.8) {
    earned.add('constitution-scholar');
  }

  const ana = state.categoryStats.analytical;
  if (ana.attempted >= 10 && ana.correct / ana.attempted >= 0.8) {
    earned.add('logic-master');
  }

  const ver = state.categoryStats.verbal;
  if (ver.attempted >= 10 && ver.correct / ver.attempted >= 0.8) {
    earned.add('verbal-ace');
  }

  if (state.testHistory.some((t) => t.mode === 'mock')) {
    earned.add('first-mock');
  }

  if (state.streak.longest >= 7 || state.streak.current >= 7) {
    earned.add('streak-7');
  }

  if (state.testHistory.some((t) => t.mode === 'boss' && t.pct >= 80)) {
    earned.add('boss-slayer');
  }

  if (Object.values(state.topicStats).some((t) => t.bestScorePct >= 90)) {
    earned.add('topic-master');
  }

  const num = state.categoryStats.numerical;
  if (num.attempted >= 15 && num.correct / num.attempted >= 0.8) {
    earned.add('numerical-ninja');
  }

  const ethics = state.topicStats['general-info:RA 6713'];
  if (ethics && ethics.attempted >= 5 && ethics.correct / ethics.attempted >= 0.8) {
    earned.add('ethics-pro');
  }

  if (state.testHistory.some((t) => t.label.toLowerCase().includes('realism'))) {
    earned.add('realism-ready');
  }

  if (state.testHistory.some((t) => t.mode === 'mock' && t.pct >= 80)) {
    earned.add('passing-club');
  }

  if (getTotalAttempted(state) >= 100) {
    earned.add('century-club');
  }

  if (state.streak.longest >= 14 || state.streak.current >= 14) {
    earned.add('streak-14');
  }

  if (Object.keys(state.mistakeNotes || {}).length >= 5) {
    earned.add('mistake-fixer');
  }

  if (getCategoriesPracticed5(state) >= 4) {
    earned.add('all-rounder');
  }

  return Array.from(earned);
}
