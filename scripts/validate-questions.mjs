import fs from 'node:fs';
import path from 'node:path';

const QUESTIONS_DIR = path.resolve(process.cwd(), 'src/data/questions');
const FILES = ['numerical.json', 'verbal.json', 'analytical.json', 'general-info.json', 'realism-mock.json'];

const GENERIC_BANS = [
  'wrong answer',
  'incorrect',
  'try again',
  'not correct',
];

let totalQuestions = 0;
let errors = 0;
const countsByCategory = {};
const needsReviewIds = [];

for (const file of FILES) {
  const fullPath = path.join(QUESTIONS_DIR, file);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const items = JSON.parse(raw);

  if (!Array.isArray(items)) {
    console.error(`[FAIL] ${file}: root must be an array`);
    errors++;
    continue;
  }

  for (const q of items) {
    totalQuestions++;
    countsByCategory[q.category] = (countsByCategory[q.category] || 0) + 1;
    if (q.needsReview) needsReviewIds.push(q.id);

    if (!q.explanation || typeof q.explanation !== 'string' || q.explanation.trim().length < 10) {
      console.error(`[FAIL] ${file} (${q.id}): missing or too-short explanation`);
      errors++;
    }

    if (!Array.isArray(q.choices) || q.choices.length < 4) {
      console.error(`[FAIL] ${file} (${q.id}): must have at least 4 choices`);
      errors++;
      continue;
    }

    const seenTexts = new Set();
    q.choices.forEach((c, idx) => {
      const normalized = String(c.text || '').trim().toLowerCase();
      if (!normalized) {
        console.error(`[FAIL] ${file} (${q.id}): choice[${idx}] has empty text`);
        errors++;
      }
      if (seenTexts.has(normalized)) {
        console.error(`[FAIL] ${file} (${q.id}): duplicate choice "${c.text}"`);
        errors++;
      }
      seenTexts.add(normalized);

      if (idx !== q.answer) {
        const ww = typeof c.whyWrong === 'string' ? c.whyWrong.trim() : '';
        if (ww.length < 8) {
          console.error(`[FAIL] ${file} (${q.id}): wrong choice[${idx}] missing specific whyWrong`);
          errors++;
        } else if (GENERIC_BANS.includes(ww.toLowerCase())) {
          console.error(`[FAIL] ${file} (${q.id}): wrong choice[${idx}] has generic whyWrong "${ww}"`);
          errors++;
        }
      }
    });

    if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.choices.length) {
      console.error(`[FAIL] ${file} (${q.id}): invalid answer index ${q.answer}`);
      errors++;
    }
  }
}

console.log(`Question Validation Summary (${totalQuestions} static JSON questions):`);
for (const [cat, cnt] of Object.entries(countsByCategory)) {
  console.log(`  - ${cat}: ${cnt} questions`);
}
console.log(`  - Flagged needsReview: ${needsReviewIds.length}`);

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}
console.log('All question bank quality gates passed!');
