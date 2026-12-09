import type { CategoryId, Question } from '../types';
import numericalJson from './questions/numerical.json';
import verbalJson from './questions/verbal.json';
import analyticalJson from './questions/analytical.json';
import generalInfoJson from './questions/general-info.json';
import realismMockJson from './questions/realism-mock.json';
import { generateNumericalSet } from './numericalGenerator';
import { CATEGORIES } from './categories';

export const REALISM_MOCK_QUESTIONS: Question[] = (realismMockJson as Question[]).map((q) => ({
  ...q,
  examStyle: true,
}));

function mergeWithRealism(category: CategoryId, base: Question[]): Question[] {
  const taggedBase = base.map((q) =>
    q.id.startsWith('pdf-') ? { ...q, examStyle: true } : q
  );
  const seen = new Set(taggedBase.map((q) => q.id));
  const extras = REALISM_MOCK_QUESTIONS.filter(
    (q) => q.category === category && !seen.has(q.id)
  );
  return [...taggedBase, ...extras];
}

const STATIC_BY_CATEGORY: Record<CategoryId, Question[]> = {
  numerical: mergeWithRealism('numerical', numericalJson as Question[]),
  verbal: mergeWithRealism('verbal', verbalJson as Question[]),
  analytical: mergeWithRealism('analytical', analyticalJson as Question[]),
  'general-info': mergeWithRealism('general-info', generalInfoJson as Question[]),
};

export const ALL_STATIC_QUESTIONS: Question[] = [
  ...STATIC_BY_CATEGORY.numerical,
  ...STATIC_BY_CATEGORY.verbal,
  ...STATIC_BY_CATEGORY.analytical,
  ...STATIC_BY_CATEGORY['general-info'],
];

let runtimeByCategory: Record<CategoryId, Question[]> = {
  numerical: [...STATIC_BY_CATEGORY.numerical],
  verbal: [...STATIC_BY_CATEGORY.verbal],
  analytical: [...STATIC_BY_CATEGORY.analytical],
  'general-info': [...STATIC_BY_CATEGORY['general-info']],
};

export function setRuntimeQuestions(all: Question[]): void {
  const next: Record<CategoryId, Question[]> = {
    numerical: [],
    verbal: [],
    analytical: [],
    'general-info': [],
  };
  for (const q of all) {
    if (next[q.category]) {
      next[q.category].push(q);
    }
  }
  runtimeByCategory = next;
}

export function getRealismMockQuestions(seed = Date.now(), seenIds: string[] = []): Question[] {
  return smartSelect(REALISM_MOCK_QUESTIONS, REALISM_MOCK_QUESTIONS.length, seenIds, seed);
}

export function getQuestionById(id: string): Question | undefined {
  const all = [
    ...runtimeByCategory.numerical,
    ...runtimeByCategory.verbal,
    ...runtimeByCategory.analytical,
    ...runtimeByCategory['general-info'],
    ...REALISM_MOCK_QUESTIONS,
  ];
  const staticHit = all.find((q) => q.id === id);
  if (staticHit) return staticHit;

  // Support regenerating numerical questions by id if needed (num-gen-<key>-<seed>)
  if (id.startsWith('num-gen-')) {
    const parts = id.split('-');
    const seed = Number(parts[parts.length - 1]);
    const code = parts[2];
    const map: Record<string, string> = {
      basic: 'Basic Operations',
      frac: 'Fractions',
      dec: 'Decimals',
      pct: 'Percentage',
      ratio: 'Ratio',
      avg: 'Average',
      age: 'Age',
      work: 'Work',
      dist: 'Distance',
      si: 'Simple Interest',
      series: 'Number Series',
    };
    const topic = map[code];
    if (topic && Number.isFinite(seed)) {
      return generateNumericalSet(topic, 1, seed)[0];
    }
  }
  return undefined;
}

function shuffleWithSeed<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Smart Shuffle: prioritizes unseen questions first (shuffled),
 * then fills any remaining slots from seen questions (shuffled).
 */
export function smartSelect(
  pool: Question[],
  count: number,
  seenIds: string[] = [],
  seed = Date.now()
): Question[] {
  const seenSet = new Set(seenIds);
  const unseen = shuffleWithSeed(
    pool.filter((q) => !seenSet.has(q.id)),
    seed
  );
  const seen = shuffleWithSeed(
    pool.filter((q) => seenSet.has(q.id)),
    seed + 7919
  );
  return [...unseen, ...seen].slice(0, Math.min(count, pool.length));
}

export function getQuestionsForTopic(
  category: CategoryId,
  topic: string,
  count = 5,
  seed = Date.now(),
  langFilter: 'all' | 'en' | 'fil' = 'all',
  seenIds: string[] = []
): Question[] {
  if (category === 'numerical') {
    const staticTopic = smartSelect(
      runtimeByCategory.numerical.filter((q) => q.topic === topic),
      count,
      seenIds,
      seed
    );
    const needed = Math.max(0, count - staticTopic.length);
    const generated = generateNumericalSet(topic, needed, seed);
    return [...staticTopic, ...generated].slice(0, count);
  }

  const matchesLang = (q: Question) =>
    category !== 'verbal' || langFilter === 'all' || q.lang === langFilter;

  const filteredCat = runtimeByCategory[category].filter(matchesLang);
  const pool = filteredCat.length > 0 ? filteredCat : runtimeByCategory[category];
  const topicPool = pool.filter((q) => q.topic === topic);
  const picked = smartSelect(topicPool, count, seenIds, seed);
  if (picked.length >= count) {
    return picked;
  }
  const rest = smartSelect(
    pool.filter((q) => q.topic !== topic),
    count - picked.length,
    seenIds,
    seed + 31
  );
  return [...picked, ...rest].slice(0, Math.min(count, pool.length));
}

export function getQuestionsForCategory(
  category: CategoryId,
  count = 10,
  seed = Date.now(),
  seenIds: string[] = []
): Question[] {
  if (category === 'numerical') {
    const staticPicked = smartSelect(
      runtimeByCategory.numerical,
      Math.min(count, Math.ceil(count * 0.6)),
      seenIds,
      seed
    );
    const numMeta = CATEGORIES.find((c) => c.id === 'numerical')!;
    const out: Question[] = [...staticPicked];
    for (let i = out.length; i < count; i++) {
      const topic = numMeta.topics[i % numMeta.topics.length];
      out.push(generateNumericalSet(topic, 1, seed + i * 1013)[0]);
    }
    return shuffleWithSeed(out, seed + 17);
  }

  return smartSelect(runtimeByCategory[category], count, seenIds, seed);
}

export function getMixedMockQuestions(
  count = 20,
  seed = Date.now(),
  seenIds: string[] = []
): Question[] {
  const numCount = Math.round(count * 0.35);
  const verCount = Math.round(count * 0.30);
  const anaCount = Math.round(count * 0.25);
  const genCount = Math.max(1, count - numCount - verCount - anaCount);

  const cyclePool = (cat: CategoryId, needed: number, s: number): Question[] => {
    if (cat === 'numerical') return getQuestionsForCategory('numerical', needed, s, seenIds);
    const base = smartSelect(runtimeByCategory[cat], runtimeByCategory[cat].length, seenIds, s);
    const out: Question[] = [];
    for (let i = 0; i < needed; i++) {
      const item = base[i % base.length];
      out.push(i < base.length ? item : { ...item, id: `${item.id}-m${i}` });
    }
    return out;
  };

  return [
    ...cyclePool('numerical', numCount, seed + 11),
    ...cyclePool('verbal', verCount, seed + 23),
    ...cyclePool('analytical', anaCount, seed + 37),
    ...cyclePool('general-info', genCount, seed + 53),
  ].slice(0, count);
}
