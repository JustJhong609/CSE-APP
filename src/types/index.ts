export type CategoryId = 'numerical' | 'verbal' | 'analytical' | 'general-info';

export interface QuestionChoice {
  text: string;
  whyWrong: string; // "" for the correct choice; specific mistake explanation for every wrong choice
  svgDiagram?: string;
}

export interface QuestionChartData {
  title: string;
  unit?: string;
  bars: Array<{ label: string; value: number }>;
}

export interface Question {
  id: string;
  category: CategoryId;
  topic: string;
  lang?: 'en' | 'fil';
  question: string;
  chartData?: QuestionChartData;
  svgDiagram?: string;
  choices: QuestionChoice[];
  answer: number; // index into choices
  hints: [string, string, string]; // 3-step hint ladder
  explanation: string;
  shortcut?: string;
  longMethod?: string;
  source?: string; // required for General Information items
  examStyle?: boolean; // true for CSE realism / exam-style items
  needsReview?: boolean;
}

export interface Lesson {
  id: string;
  category: CategoryId;
  topic: string;
  title: string;
  shortLesson: string;
  shortcut: string;
  memoryAid: string;
  workedExample: {
    problem: string;
    steps: string[];
    answer: string;
  };
  whenTrickFails: string;
}

export type LevelName =
  | 'Rookie'
  | 'Learner'
  | 'Solver'
  | 'Strategist'
  | 'Ace'
  | 'Topnotcher';

export interface ReviewItem {
  questionId: string;
  category: CategoryId;
  topic: string;
  stage: 0 | 1 | 2; // 0 = 1 day, 1 = 3 days, 2 = 7 days
  nextReviewAt: string; // ISO date string YYYY-MM-DD
  missedCount: number;
  lastMissedAt: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  type: 'numerical' | 'review' | 'no-hints' | 'any-questions';
  target: number;
  progress: number;
  completed: boolean;
  rewardClaimed: boolean;
}

export interface TopicStats {
  attempted: number;
  correct: number;
  bestScorePct: number;
  lessonCompleted: boolean;
  bossCompleted?: boolean;
}

export interface TestResult {
  id: string;
  date: string;
  mode: 'topic' | 'mock' | 'boss';
  label: string;
  score: number;
  total: number;
  pct: number;
  avgSecondsPerQuestion: number;
}

export type AccentTheme = 'teal' | 'rose' | 'indigo' | 'amber';

export interface UserSettings {
  soundEnabled: boolean; // default false
  reducedMotion: boolean;
  theme: 'system' | 'light' | 'dark';
  accent: AccentTheme;
  reminderEnabled: boolean;
  reminderTime: string; // HH:MM
}

export interface AppState {
  version: number;
  nickname: string;
  xp: number;
  activityLog: Record<string, number>; // YYYY-MM-DD -> questions answered
  streak: {
    current: number;
    longest: number;
    lastActiveDate: string | null; // YYYY-MM-DD
    todayQuestionCount: number;
    todayDate: string;
    freezesAvailable: number;
    lastFreezeResetWeek: string; // YYYY-Www
    dailyGoalAwardedToday: boolean;
  };
  topicStats: Record<string, TopicStats>; // key: `${category}:${topic}`
  categoryStats: Record<CategoryId, { attempted: number; correct: number }>;
  reviewQueue: Record<string, ReviewItem>;
  mistakeNotes: Record<string, string>; // questionId -> personal note
  seenQuestionIds: string[]; // tracks answered question IDs for Smart Shuffle
  badges: string[];
  dailyQuests: {
    date: string;
    quests: DailyQuest[];
  };
  testHistory: TestResult[];
  settings: UserSettings;
}
