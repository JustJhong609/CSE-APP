import { describe, it, expect } from 'vitest';
import {
  calculateQuestionXp,
  getComboMultiplier,
  getLevelInfo,
  scheduleNextReview,
} from '../gamification';

describe('Gamification & Spaced Repetition', () => {
  it('calculates combo multiplier up to x3', () => {
    expect(getComboMultiplier(1)).toBe(1);
    expect(getComboMultiplier(2)).toBe(1);
    expect(getComboMultiplier(3)).toBe(2);
    expect(getComboMultiplier(5)).toBe(3);
    expect(getComboMultiplier(10)).toBe(3);
  });

  it('awards +10 base, +5 no-hint bonus, and never subtracts XP for hints', () => {
    expect(calculateQuestionXp(true, false, 1)).toBe(15);
    expect(calculateQuestionXp(true, true, 1)).toBe(10);
    expect(calculateQuestionXp(true, false, 5)).toBe(35); // 10*3 + 5
    expect(calculateQuestionXp(false, true, 0)).toBe(0);
  });

  it('maps XP to CSE Tutor levels correctly', () => {
    expect(getLevelInfo(0).level.name).toBe('Rookie');
    expect(getLevelInfo(150).level.name).toBe('Learner');
    expect(getLevelInfo(400).level.name).toBe('Solver');
    expect(getLevelInfo(800).level.name).toBe('Strategist');
    expect(getLevelInfo(1400).level.name).toBe('Ace');
    expect(getLevelInfo(2200).level.name).toBe('Topnotcher');
  });

  it('schedules spaced repetition at 1, 3, and 7 days then graduates', () => {
    const step0 = scheduleNextReview(undefined, 'q1', 'numerical', 'Percentage', false, '2026-12-01');
    expect(step0?.stage).toBe(0);
    expect(step0?.nextReviewAt).toBe('2026-12-02');

    const step1 = scheduleNextReview(step0!, 'q1', 'numerical', 'Percentage', true, '2026-12-02');
    expect(step1?.stage).toBe(1);
    expect(step1?.nextReviewAt).toBe('2026-12-05');

    const step2 = scheduleNextReview(step1!, 'q1', 'numerical', 'Percentage', true, '2026-12-05');
    expect(step2?.stage).toBe(2);
    expect(step2?.nextReviewAt).toBe('2026-12-12');

    const graduated = scheduleNextReview(step2!, 'q1', 'numerical', 'Percentage', true, '2026-12-12');
    expect(graduated).toBeNull();
  });
});
