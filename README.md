# CSE Tutor

A gamified, mobile-first, 100% offline practice app for the **Philippine Civil Service Exam (Professional Level)**, built with React, Vite, TypeScript, Dexie (IndexedDB), PWA, and Android Capacitor.

No backend, no login, no analytics, no ads — your name, progress, and custom question banks stay on your device.

---

## Features

### Exam Coverage (Professional Level — 110 Static Questions + 11 Randomized Math Generators)
- **Numerical Ability** (24 static + 11 randomized generators): Basic Operations, Fractions, Decimals, Percentage, Ratio, Average, Age, Work, Distance, Simple Interest, Number Series (with **KaTeX** equations, long method vs. shortcut, and unit-tested generators).
- **Verbal Ability — English & Filipino** (29 static): Vocabulary (Synonyms, Antonyms, Kasingkahulugan, Kasalungat, Kawikaan), Grammar (Identifying Errors, Wastong Gamit), Sentence Completion, Paragraph Organization (English & Pagtatalata), Reading Comprehension (with Mixed / English / Filipino filter).
- **Analytical Ability** (28 static): Single- & Double-Word Analogies, Logic & Inductive Reasoning, Assumptions & Conclusions, Abstract Reasoning (theme-aware **inline SVG diagrams**), Data Interpretation (SVG bar charts).
- **General Information** (29 static): 1987 Constitution, RA 6713, Peace & Human Rights, Environmental Protection (each item cited with its legal source).

### Tutoring & Study Tools
- **Learn**: Short lessons, exam shortcuts, memory aids, worked examples, and *"When the Trick Fails"* traps.
- **Practice**: One question per screen, 3-step free hint ladder, toggleable finger-drawing **Scratchpad** for math/analytical items, **KaTeX** math rendering (`$...$` LaTeX + stacked fractions), inline SVG diagrams, and instant wrong-answer feedback explaining *why* the chosen option is wrong.
- **Spaced Repetition Review**: Missed questions return after **1, 3, and 7 days**, paired with a personal **Mistake Notebook**.
- **Timed Tests & Mock Exams**: Quick 20-item mock, full **170-item (3h 10m) CSE Professional simulator**, Category Boss Rounds, question flagging, Question Navigator Grid, and full post-test explanations.
- **Progress & Weakest Topics**: Category accuracy rings against an **80% target**, one-tap *"Fix My Weakest Topic"* drill, and a 28-day activity heatmap.

### Gamification
- **XP & Levels**: `+10` XP correct, `+5` no-hint bonus, `+20` daily goal & quests (hints and explanations never cost XP). Six levels from **Rookie** to **Topnotcher** with level-up confetti.
- **Streaks & Freezes**: 10 questions/day counts toward your streak, with **1 free weekly streak freeze** (plus `+1` bonus freeze every completed 7-day week).
- **Hearts, Combo, Quests & Badges**: 5 hearts per practice round, up to `x3` combo multiplier, 3 daily quests, topic map with gold stars at `≥90%`, and mastery badges with progress bars.

### Privacy, Offline Storage & Android Native
- **Dexie (IndexedDB) + JSON**: Stores user progress and seeded/custom question banks offline.
- **Import / Export**: Export progress via native Android Share sheet (or browser JSON download), import progress backups, and import custom JSON question banks directly into any Category & Topic via the Settings modal.
- **Android Capacitor Plugins**: Hardware back button (`@capacitor/app`), haptic feedback (`@capacitor/haptics`), offline daily study reminder (`@capacitor/local-notifications`), native file share (`@capacitor/filesystem`, `@capacitor/share`), and status bar theming (`@capacitor/status-bar`).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, React Router
- **Storage**: Dexie (IndexedDB) + `localStorage` fallback
- **Mobile & Offline**: Capacitor 7 (Android), `vite-plugin-pwa`, local bundled fonts (`@fontsource/plus-jakarta-sans`, `@fontsource/nunito`), Lucide SVG icons, **KaTeX** (local bundled math fonts), inline theme-aware SVGs
- **Testing & Quality Gates**: Vitest + build-time question bank validator (`scripts/validate-questions.mjs`)

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm
- Android Studio (for building/running the Android app)

### Install Dependencies
```bash
npm install
```

### Run Web Dev Server
```bash
npm run dev
```

### Run Unit Tests & Question Validation
```bash
npm test
npm run validate:questions
```

### Build & Sync to Android Capacitor
```bash
npm run cap:sync
npx cap open android
```

---

## Custom Question Bank JSON Format

In **Settings → Import Custom Question Bank (JSON)**, select the target Category and Topic, then paste or upload a `.json` file in this format:

```json
[
  {
    "question": "Under the 1987 Constitution, how many Senators compose the Senate?",
    "choices": [
      { "text": "24 Senators" },
      { "text": "12 Senators", "whyWrong": "12 are elected every 3 years, not the full Senate." },
      { "text": "36 Senators", "whyWrong": "The Constitution sets the Senate at 24." },
      { "text": "50 Senators", "whyWrong": "Too high." }
    ],
    "answer": 0,
    "hints": [
      "Check Article VI, Section 2.",
      "Half are elected every 3 years (12).",
      "12 x 2 = 24."
    ],
    "explanation": "Article VI, Section 2 sets the Senate at 24 Senators elected at large.",
    "shortcut": "Senate = 24 total.",
    "source": "1987 Philippine Constitution, Art. VI, Sec. 2"
  }
]
```

*(Note: `answer` is 0-based. `category`, `topic`, and `id` are automatically filled from your modal selection.)*

---

## Project Structure

```text
src/
  components/   # AnswerFeedbackPanel, MathText (KaTeX), AbstractDiagram (SVG), Scratchpad, DataChart, ImportQuestionsModal, BottomNav, ProgressRing, LevelUpModal
  data/         # categories, lessons, questionBank, numericalGenerator, questions/*.json
  db/           # Dexie IndexedDB schema, seeder & custom JSON importer
  lib/          # gamification, haptics, notifications, nativeExport, sound
  pages/        # Welcome, Home, Learn, Practice, Review, Test, Progress, Settings
  store/        # AppContext state & persistence
  styles/       # Design tokens (light/dark teal theme) & global styles
scripts/
  validate-questions.mjs  # Build-time question quality gate
android/                  # Capacitor Android project
```

## License

See [LICENSE](./LICENSE).
