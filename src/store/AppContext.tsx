import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { AppState, CategoryId, LevelName, TestResult, UserSettings } from '../types';
import {
  calculateQuestionXp,
  createDailyQuests,
  daysBetweenIso,
  evaluateNewBadges,
  getIsoWeekKey,
  getLevelInfo,
  scheduleNextReview,
  todayIso,
} from '../lib/gamification';
import { topicKey } from '../data/categories';
import { setRuntimeQuestions } from '../data/questionBank';
import { playTone } from '../lib/sound';
import { triggerHaptic } from '../lib/haptics';
import {
  clearProfileInDb,
  getAllDbQuestions,
  importCustomQuestionsJson,
  loadProfileFromDb,
  saveProfileToDb,
  seedQuestionBank,
} from '../db/database';

const STORAGE_KEY = 'cse-tutor-state-v1';

export function createInitialState(): AppState {
  const today = todayIso();
  return {
    version: 1,
    nickname: '',
    xp: 0,
    activityLog: {},
    streak: {
      current: 0,
      longest: 0,
      lastActiveDate: null,
      todayQuestionCount: 0,
      todayDate: today,
      freezesAvailable: 1,
      lastFreezeResetWeek: getIsoWeekKey(),
      dailyGoalAwardedToday: false,
    },
    topicStats: {},
    categoryStats: {
      numerical: { attempted: 0, correct: 0 },
      verbal: { attempted: 0, correct: 0 },
      analytical: { attempted: 0, correct: 0 },
      'general-info': { attempted: 0, correct: 0 },
    },
    reviewQueue: {},
    mistakeNotes: {},
    seenQuestionIds: [],
    badges: [],
    dailyQuests: {
      date: today,
      quests: createDailyQuests(),
    },
    testHistory: [],
    settings: {
      soundEnabled: false,
      reducedMotion: false,
      theme: 'system',
      accent: 'teal',
      reminderEnabled: false,
      reminderTime: '19:00',
    },
  };
}

function normalizeStateForToday(state: AppState): AppState {
  const today = todayIso();
  const week = getIsoWeekKey();
  let next = { ...state };

  // Reset weekly streak freeze
  if (next.streak.lastFreezeResetWeek !== week) {
    next = {
      ...next,
      streak: {
        ...next.streak,
        freezesAvailable: 1,
        lastFreezeResetWeek: week,
      },
    };
  }

  // Roll over day counters & check streak continuity
  if (next.streak.todayDate !== today) {
    let current = next.streak.current;
    let freezes = next.streak.freezesAvailable;
    if (next.streak.lastActiveDate) {
      const gap = daysBetweenIso(next.streak.lastActiveDate, today);
      if (gap === 2 && freezes > 0) {
        freezes -= 1;
      } else if (gap > 1) {
        current = 0;
      }
    }
    next = {
      ...next,
      streak: {
        ...next.streak,
        current,
        freezesAvailable: freezes,
        todayDate: today,
        todayQuestionCount: 0,
        dailyGoalAwardedToday: false,
      },
    };
  }

  // Refresh daily quests if new day
  if (next.dailyQuests.date !== today) {
    next = {
      ...next,
      dailyQuests: {
        date: today,
        quests: createDailyQuests(),
      },
    };
  }

  return next;
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.xp !== 'number') {
      return createInitialState();
    }
    return normalizeStateForToday({
      ...createInitialState(),
      ...parsed,
      settings: {
        ...createInitialState().settings,
        ...(parsed.settings || {}),
      },
    });
  } catch {
    return createInitialState();
  }
}

interface AppContextValue {
  state: AppState;
  levelUpModal: LevelName | null;
  dismissLevelUp: () => void;
  setNickname: (name: string) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  completeLesson: (category: CategoryId, topic: string) => void;
  recordAnswer: (params: {
    questionId: string;
    category: CategoryId;
    topic: string;
    isCorrect: boolean;
    usedHints: boolean;
    consecutiveCorrect: number;
    isReview?: boolean;
  }) => number;
  completeRound: (params: {
    category?: CategoryId;
    topic?: string;
    scorePct: number;
    usedAnyHints: boolean;
    isReview?: boolean;
  }) => void;
  recordTestResult: (result: Omit<TestResult, 'id' | 'date'>) => void;
  saveMistakeNote: (questionId: string, note: string) => void;
  exportData: () => string;
  importData: (jsonText: string) => { ok: boolean; error?: string };
  importQuestionBank: (
    jsonText: string,
    destination?: { category: CategoryId; topic: string }
  ) => Promise<{ ok: boolean; count?: number; error?: string }>;
  dbQuestionCount: number;
  resetAllProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadState());
  const [levelUpModal, setLevelUpModal] = useState<LevelName | null>(null);
  const [dbQuestionCount, setDbQuestionCount] = useState<number>(0);

  // Hydrate from Dexie (IndexedDB) and seed JSON question banks on startup
  useEffect(() => {
    let active = true;
    (async () => {
      await seedQuestionBank();
      const allQs = await getAllDbQuestions();
      if (active) {
        setRuntimeQuestions(allQs);
        setDbQuestionCount(allQs.length);
      }
      const dbState = await loadProfileFromDb();
      if (active && dbState && typeof dbState.xp === 'number') {
        setState(
          normalizeStateForToday({
            ...createInitialState(),
            ...dbState,
            settings: {
              ...createInitialState().settings,
              ...(dbState.settings || {}),
            },
          })
        );
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void saveProfileToDb(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Apply theme, accent palette & reduced motion to document root
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', state.settings.theme);
    }
    const accent = state.settings.accent || 'teal';
    if (accent === 'teal') {
      root.removeAttribute('data-accent');
    } else {
      root.setAttribute('data-accent', accent);
    }
    root.setAttribute('data-reduced-motion', String(state.settings.reducedMotion));
  }, [state.settings.theme, state.settings.accent, state.settings.reducedMotion]);

  const dismissLevelUp = useCallback(() => setLevelUpModal(null), []);

  const setNickname = useCallback((name: string) => {
    const trimmed = name.trim().slice(0, 32);
    setState((prev) => ({ ...prev, nickname: trimmed }));
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const completeLesson = useCallback((category: CategoryId, topic: string) => {
    const key = topicKey(category, topic);
    setState((prev) => {
      const existing = prev.topicStats[key] || {
        attempted: 0,
        correct: 0,
        bestScorePct: 0,
        lessonCompleted: false,
      };
      return {
        ...prev,
        topicStats: {
          ...prev.topicStats,
          [key]: { ...existing, lessonCompleted: true },
        },
      };
    });
  }, []);

  const recordAnswer: AppContextValue['recordAnswer'] = useCallback((params) => {
    const earnedXp = calculateQuestionXp(
      params.isCorrect,
      params.usedHints,
      params.consecutiveCorrect
    );

    setState((prev) => {
      const normalized = normalizeStateForToday(prev);
      const today = todayIso();
      const prevLevel = getLevelInfo(normalized.xp).level.name;

      let addedXp = earnedXp;
      const newTodayCount = normalized.streak.todayQuestionCount + 1;
      let newStreakCurrent = normalized.streak.current;
      let newStreakLongest = normalized.streak.longest;
      let newLastActive = normalized.streak.lastActiveDate;
      let newFreezes = normalized.streak.freezesAvailable;
      let dailyGoalAwarded = normalized.streak.dailyGoalAwardedToday;

      if (newTodayCount >= 10 && !dailyGoalAwarded) {
        dailyGoalAwarded = true;
        addedXp += 20; // +20 XP for completing daily goal
        if (newLastActive !== today) {
          newStreakCurrent += 1;
          newStreakLongest = Math.max(newStreakLongest, newStreakCurrent);
          newLastActive = today;
          // Award +1 free streak freeze every completed 7-day week
          if (newStreakCurrent > 0 && newStreakCurrent % 7 === 0) {
            newFreezes += 1;
          }
        }
      }

      const key = topicKey(params.category, params.topic);
      const tPrev = normalized.topicStats[key] || {
        attempted: 0,
        correct: 0,
        bestScorePct: 0,
        lessonCompleted: false,
      };
      const cPrev = normalized.categoryStats[params.category];

      // Update spaced repetition queue
      const nextReviewQueue = { ...normalized.reviewQueue };
      const existingReview = nextReviewQueue[params.questionId];
      const updatedReview = scheduleNextReview(
        existingReview,
        params.questionId,
        params.category,
        params.topic,
        params.isCorrect,
        today
      );
      if (updatedReview) {
        nextReviewQueue[params.questionId] = updatedReview;
      } else if (existingReview && params.isCorrect) {
        delete nextReviewQueue[params.questionId];
      }

      // Update daily quests (numerical count)
      const nextQuests = normalized.dailyQuests.quests.map((q) => {
        if (q.type === 'numerical' && params.category === 'numerical' && !q.completed) {
          const progress = Math.min(q.target, q.progress + 1);
          const completed = progress >= q.target;
          if (completed && !q.rewardClaimed) {
            addedXp += 20;
          }
          return { ...q, progress, completed, rewardClaimed: completed || q.rewardClaimed };
        }
        return q;
      });

      const nextXp = normalized.xp + addedXp;
      const nextLevel = getLevelInfo(nextXp).level.name;
      if (nextLevel !== prevLevel) {
        setLevelUpModal(nextLevel);
        playTone('levelup', normalized.settings.soundEnabled);
        void triggerHaptic('levelup', normalized.settings.reducedMotion);
      } else {
        playTone(params.isCorrect ? 'correct' : 'wrong', normalized.settings.soundEnabled);
        void triggerHaptic(params.isCorrect ? 'correct' : 'wrong', normalized.settings.reducedMotion);
      }

      const prevSeen = normalized.seenQuestionIds || [];
      const nextSeen = prevSeen.includes(params.questionId)
        ? prevSeen
        : [...prevSeen, params.questionId];

      const nextState: AppState = {
        ...normalized,
        xp: nextXp,
        seenQuestionIds: nextSeen,
        activityLog: {
          ...(normalized.activityLog || {}),
          [today]: ((normalized.activityLog || {})[today] || 0) + 1,
        },
        streak: {
          ...normalized.streak,
          current: newStreakCurrent,
          longest: newStreakLongest,
          lastActiveDate: newLastActive,
          freezesAvailable: newFreezes,
          todayQuestionCount: newTodayCount,
          dailyGoalAwardedToday: dailyGoalAwarded,
        },
        topicStats: {
          ...normalized.topicStats,
          [key]: {
            ...tPrev,
            attempted: tPrev.attempted + 1,
            correct: tPrev.correct + (params.isCorrect ? 1 : 0),
          },
        },
        categoryStats: {
          ...normalized.categoryStats,
          [params.category]: {
            attempted: cPrev.attempted + 1,
            correct: cPrev.correct + (params.isCorrect ? 1 : 0),
          },
        },
        reviewQueue: nextReviewQueue,
        dailyQuests: {
          ...normalized.dailyQuests,
          quests: nextQuests,
        },
      };

      nextState.badges = evaluateNewBadges(nextState);
      return nextState;
    });

    return earnedXp;
  }, []);

  const completeRound: AppContextValue['completeRound'] = useCallback((params) => {
    setState((prev) => {
      const normalized = normalizeStateForToday(prev);
      let addedXp = 0;

      const nextTopicStats = { ...normalized.topicStats };
      if (params.category && params.topic) {
        const key = topicKey(params.category, params.topic);
        const existing = nextTopicStats[key] || {
          attempted: 0,
          correct: 0,
          bestScorePct: 0,
          lessonCompleted: false,
        };
        nextTopicStats[key] = {
          ...existing,
          bestScorePct: Math.max(existing.bestScorePct, params.scorePct),
        };
      }

      const nextQuests = normalized.dailyQuests.quests.map((q) => {
        if (q.completed) return q;
        if (q.type === 'review' && params.isReview) {
          addedXp += 20;
          return { ...q, progress: q.target, completed: true, rewardClaimed: true };
        }
        if (q.type === 'no-hints' && !params.usedAnyHints) {
          addedXp += 20;
          return { ...q, progress: q.target, completed: true, rewardClaimed: true };
        }
        return q;
      });

      const nextState: AppState = {
        ...normalized,
        xp: normalized.xp + addedXp,
        topicStats: nextTopicStats,
        dailyQuests: {
          ...normalized.dailyQuests,
          quests: nextQuests,
        },
      };
      nextState.badges = evaluateNewBadges(nextState);
      return nextState;
    });
  }, []);

  const recordTestResult: AppContextValue['recordTestResult'] = useCallback((result) => {
    setState((prev) => {
      const entry: TestResult = {
        ...result,
        id: `test-${Date.now()}`,
        date: todayIso(),
      };
      const nextState: AppState = {
        ...prev,
        testHistory: [entry, ...prev.testHistory].slice(0, 30),
      };
      nextState.badges = evaluateNewBadges(nextState);
      return nextState;
    });
  }, []);

  const saveMistakeNote = useCallback((questionId: string, note: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.mistakeNotes };
      if (note.trim()) {
        nextNotes[questionId] = note.trim();
      } else {
        delete nextNotes[questionId];
      }
      return { ...prev, mistakeNotes: nextNotes };
    });
  }, []);

  const exportData = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importData = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as AppState;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof parsed.xp !== 'number' ||
        !Number.isFinite(parsed.xp) ||
        parsed.xp < 0
      ) {
        return { ok: false, error: 'Invalid backup file format.' };
      }
      const merged = normalizeStateForToday({
        ...createInitialState(),
        ...parsed,
      });
      setState(merged);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON backup.' };
    }
  }, []);

  const importQuestionBank = useCallback(
    async (jsonText: string, destination?: { category: CategoryId; topic: string }) => {
      const res = await importCustomQuestionsJson(jsonText, destination);
      if (res.ok) {
        const allQs = await getAllDbQuestions();
        setRuntimeQuestions(allQs);
        setDbQuestionCount(allQs.length);
      }
      return res;
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    void clearProfileInDb();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        levelUpModal,
        dismissLevelUp,
        setNickname,
        updateSettings,
        completeLesson,
        recordAnswer,
        completeRound,
        recordTestResult,
        saveMistakeNote,
        exportData,
        importData,
        importQuestionBank,
        dbQuestionCount,
        resetAllProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
