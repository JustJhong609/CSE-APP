import { describe, it, expect } from 'vitest';
import {
  generateBasicOperations,
  generateFractions,
  generateDecimals,
  generatePercentage,
  generateRatio,
  generateAverage,
  generateAge,
  generateWork,
  generateDistance,
  generateSimpleInterest,
  generateNumberSeries,
} from '../numericalGenerator';
import type { Question } from '../../types';

function assertValidQuestion(q: Question) {
  expect(q.choices.length).toBe(4);
  expect(q.answer).toBeGreaterThanOrEqual(0);
  expect(q.answer).toBeLessThan(4);
  expect(q.hints.length).toBe(3);
  expect(q.explanation.length).toBeGreaterThan(5);
  expect(q.shortcut).toBeTruthy();
  expect(q.longMethod).toBeTruthy();
  const uniqueTexts = new Set(q.choices.map((c) => c.text));
  expect(uniqueTexts.size).toBe(4);
  const correctText = q.choices[q.answer].text;
  q.choices.forEach((c, idx) => {
    if (idx !== q.answer) {
      expect(c.text).not.toBe(correctText);
      expect(typeof c.whyWrong).toBe('string');
      expect(c.whyWrong.trim().length).toBeGreaterThanOrEqual(8);
    }
  });
}

describe('Numerical Question Generators', () => {
  const seeds = [1, 42, 100, 999, 2026];

  it('verifies Basic Operations answers', () => {
    for (const seed of seeds) {
      const q = generateBasicOperations(seed);
      assertValidQuestion(q);
      const m = q.question.match(/(\d+) \+ (\d+) × (\d+) − (\d+)/);
      expect(m).toBeTruthy();
      const expected = Number(m![1]) + Number(m![2]) * Number(m![3]) - Number(m![4]);
      expect(q.choices[q.answer].text).toBe(String(expected));
    }
  });

  it('verifies Fractions answers in lowest terms', () => {
    for (const seed of seeds) {
      const q = generateFractions(seed);
      assertValidQuestion(q);
      const m = q.question.match(/(\d+)\/(\d+) \+ (\d+)\/(\d+)/);
      expect(m).toBeTruthy();
      const expectedFloat = Number(m![1]) / Number(m![2]) + Number(m![3]) / Number(m![4]);
      const ansText = q.choices[q.answer].text;
      const actualFloat = ansText.includes('/')
        ? Number(ansText.split('/')[0]) / Number(ansText.split('/')[1])
        : Number(ansText);
      expect(actualFloat).toBeCloseTo(expectedFloat, 6);
    }
  });

  it('verifies Decimals answers', () => {
    for (const seed of seeds) {
      const q = generateDecimals(seed);
      assertValidQuestion(q);
      const m = q.question.match(/([\d.]+) × ([\d.]+)/);
      expect(m).toBeTruthy();
      const expected = Number(m![1]) * Number(m![2]);
      expect(Number(q.choices[q.answer].text)).toBeCloseTo(expected, 2);
    }
  });

  it('verifies Percentage sale price answers', () => {
    for (const seed of seeds) {
      const q = generatePercentage(seed);
      assertValidQuestion(q);
      const m = q.question.match(/₱(\d+) is on sale at (\d+)% off/);
      expect(m).toBeTruthy();
      const base = Number(m![1]);
      const rate = Number(m![2]);
      const expected = base - (base * rate) / 100;
      expect(q.choices[q.answer].text).toBe(`₱${expected}`);
    }
  });

  it('verifies Ratio answers', () => {
    for (const seed of seeds) {
      const q = generateRatio(seed);
      assertValidQuestion(q);
      const m = q.question.match(/share (\d+) folders in the ratio (\d+):(\d+)/);
      expect(m).toBeTruthy();
      const total = Number(m![1]);
      const r1 = Number(m![2]);
      const r2 = Number(m![3]);
      const expected = (total / (r1 + r2)) * r2;
      expect(Number(q.choices[q.answer].text)).toBe(expected);
    }
  });

  it('verifies Average missing score answers', () => {
    for (const seed of seeds) {
      const q = generateAverage(seed);
      assertValidQuestion(q);
      const m = q.question.match(/scored (\d+), (\d+), and (\d+).*average (\d+)/);
      expect(m).toBeTruthy();
      const expected = Number(m![4]) * 4 - (Number(m![1]) + Number(m![2]) + Number(m![3]));
      expect(Number(q.choices[q.answer].text)).toBe(expected);
    }
  });

  it('verifies Age, Work, Distance, Simple Interest, and Number Series', () => {
    for (const seed of seeds) {
      assertValidQuestion(generateAge(seed));
      assertValidQuestion(generateWork(seed));
      assertValidQuestion(generateDistance(seed));
      assertValidQuestion(generateSimpleInterest(seed));
      assertValidQuestion(generateNumberSeries(seed));
    }
  });
});
