import Dexie, { type Table } from 'dexie';
import type { AppState, CategoryId, Question } from '../types';
import { ALL_STATIC_QUESTIONS } from '../data/questionBank';
import { sanitizeSvg } from '../lib/sanitizeSvg';

export interface ProfileRecord {
  id: string; // 'main'
  state: AppState;
  updatedAt: number;
}

export interface ActiveTestSnapshot {
  id: string; // 'current'
  mode: 'topic' | 'mock' | 'boss';
  label: string;
  questions: Question[];
  answers: Record<number, number>;
  flagged: Record<number, boolean>;
  index: number;
  secondsLeft: number;
  totalSeconds: number;
  updatedAt: number;
}

class CseTutorDB extends Dexie {
  profile!: Table<ProfileRecord, string>;
  questions!: Table<Question, string>;
  activeTest!: Table<ActiveTestSnapshot, string>;

  constructor() {
    super('CseTutorDB');
    this.version(1).stores({
      profile: 'id, updatedAt',
      questions: 'id, category, topic, lang',
    });
    this.version(2).stores({
      profile: 'id, updatedAt',
      questions: 'id, category, topic, lang',
      activeTest: 'id, updatedAt',
    });
  }
}

export const db = new CseTutorDB();

export async function saveActiveTestSnapshot(
  snap: Omit<ActiveTestSnapshot, 'id' | 'updatedAt'>
): Promise<void> {
  try {
    await db.activeTest.put({ ...snap, id: 'current', updatedAt: Date.now() });
  } catch {
    // ignore
  }
}

export async function loadActiveTestSnapshot(): Promise<ActiveTestSnapshot | null> {
  try {
    return (await db.activeTest.get('current')) ?? null;
  } catch {
    return null;
  }
}

export async function clearActiveTestSnapshot(): Promise<void> {
  try {
    await db.activeTest.delete('current');
  } catch {
    // ignore
  }
}

/**
 * Seeds the bundled JSON question banks into IndexedDB (Dexie) if not yet present.
 * Existing custom/imported questions are preserved.
 */
export async function seedQuestionBank(): Promise<number> {
  const existingCount = await db.questions.count();
  if (existingCount === 0) {
    await db.questions.bulkPut(ALL_STATIC_QUESTIONS);
    return ALL_STATIC_QUESTIONS.length;
  }
  // Ensure any newly added bundled JSON questions are also synced in
  await db.questions.bulkPut(ALL_STATIC_QUESTIONS);
  return db.questions.count();
}

export async function loadProfileFromDb(): Promise<AppState | null> {
  try {
    const rec = await db.profile.get('main');
    return rec ? rec.state : null;
  } catch {
    return null;
  }
}

export async function saveProfileToDb(state: AppState): Promise<void> {
  try {
    await db.profile.put({
      id: 'main',
      state,
      updatedAt: Date.now(),
    });
  } catch {
    // Fallback gracefully if IndexedDB is unavailable (e.g., private mode)
  }
}

export async function clearProfileInDb(): Promise<void> {
  try {
    await db.profile.delete('main');
  } catch {
    // ignore
  }
}

export async function importCustomQuestionsJson(
  jsonText: string,
  destination?: { category: CategoryId; topic: string }
): Promise<{ ok: boolean; count?: number; error?: string }> {
  if (jsonText.length > 5 * 1024 * 1024) {
    return { ok: false, error: 'JSON file is too large (max 5 MB).' };
  }
  try {
    const parsed = JSON.parse(jsonText);
    const items = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : null;
    if (!items) {
      return { ok: false, error: 'JSON must be an array of questions (or { "questions": [...] }).' };
    }
    const valid: Question[] = [];
    const stamp = Date.now();
    items.forEach((item: Record<string, unknown>, idx: number) => {
      if (
        item &&
        typeof item.question === 'string' &&
        Array.isArray(item.choices) &&
        item.choices.length >= 2 &&
        typeof item.answer === 'number'
      ) {
        const category = (destination?.category || item.category) as CategoryId;
        const topic = destination?.topic || (typeof item.topic === 'string' ? item.topic : 'General');
        if (!category) return;

        const rawHints = Array.isArray(item.hints) ? item.hints.map(String) : [];
        const hints: [string, string, string] = [
          rawHints[0] || 'Read the question carefully and eliminate obvious distractors.',
          rawHints[1] || 'Look for key terms or rules from the lesson.',
          rawHints[2] || 'Double-check your chosen answer against the prompt.',
        ];

        valid.push({
          id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `custom-${category}-${stamp}-${idx}`,
          category,
          topic,
          lang: item.lang === 'en' || item.lang === 'fil' ? item.lang : undefined,
          question: item.question,
          svgDiagram: typeof item.svgDiagram === 'string' ? sanitizeSvg(item.svgDiagram) : undefined,
          choices: (item.choices as Question['choices']).map((c) => ({
            text: String(c.text ?? ''),
            whyWrong: typeof c.whyWrong === 'string' ? c.whyWrong : '',
            svgDiagram: typeof c.svgDiagram === 'string' ? sanitizeSvg(c.svgDiagram) : undefined,
          })),
          answer: item.answer,
          hints,
          explanation: typeof item.explanation === 'string' ? item.explanation : 'Review the correct choice above.',
          shortcut: typeof item.shortcut === 'string' ? item.shortcut : undefined,
          longMethod: typeof item.longMethod === 'string' ? item.longMethod : undefined,
          source: typeof item.source === 'string' ? item.source : undefined,
        });
      }
    });
    if (valid.length === 0) {
      return { ok: false, error: 'No valid questions found. Check the JSON format sample.' };
    }
    await db.questions.bulkPut(valid);
    return { ok: true, count: valid.length };
  } catch {
    return { ok: false, error: 'Could not parse JSON. Make sure it is valid JSON syntax.' };
  }
}

export async function getAllDbQuestions(): Promise<Question[]> {
  try {
    return await db.questions.toArray();
  } catch {
    return ALL_STATIC_QUESTIONS;
  }
}
