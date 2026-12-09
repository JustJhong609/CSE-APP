# Badges, SVG Medallions & Realism Topic Questions — Design Specification

## Understanding Summary
- **What is being built:**
  1. **16 Badges & Achievements (+8 new)** rendered with `lucide-react` icons inside custom tiered SVG medallions (`bronze`, `silver`, `gold`, `teal`), housed in a **collapsible** Badges section on `ProgressPage.tsx`.
  2. **Realism Questions in all Category Topic Sections:** Tag (`examStyle: true`) and mix CSE-exam-style realism questions into all 4 category pools (`numerical`, `verbal`, `analytical`, `general-info`) with a subtle `"Exam Style"` chip in `PracticePage.tsx` and `TestPage.tsx`.
- **Why it exists:** Boosts motivation with clean, theme-aware visual achievements without crowding the Progress screen, and exposes learners to realistic CSE exam phrasing during regular topic practice.
- **Explicit non-goals:** No new icon npm packages, no separate `"Realism Drill"` sub-topic or extra filter UI, no backend/leaderboards.

## Assumptions & Non-Functional Requirements
- **Zero Bundle Bloat:** Uses existing `lucide-react` + lightweight inline SVG medallion component.
- **Data Preservation:** Additive badge IDs only; existing unlocked badges in `localStorage`/Dexie remain intact and new badges unlock retroactively when criteria are already met.
- **Quality Gates:** All new realism questions pass `scripts/validate-questions.mjs` (4 unique choices, specific `whyWrong`, `explanation`, 3-step `hints`).
- **Accessibility:** Collapsible Badges header has `aria-expanded`, ≥44px touch target, defaults to collapsed with a preview strip of unlocked medallions, and respects `prefers-reduced-motion`.

## Decision Log
| Decision | Alternatives Considered | Why Chosen |
|---|---|---|
| `lucide-react` + custom SVG Medallions | Install `@tabler/icons-react`, custom illustrations | Zero extra bundle bloat, crisp vector scaling, theme-aware |
| Collapsible Badges section (collapsed by default) | Always expanded, separate page | Keeps Progress page compact while still previewing unlocked medallions |
| 16 total badges (+8 new) | 24 badges | Balanced progression without clutter or redundant tiers |
| Tag & mix realism questions (`examStyle: true`) | Separate "Realism Drill" sub-topic | Seamless exam-style exposure during normal topic study, zero extra nav |

## Final Design
1. **`src/components/BadgeMedallion.tsx`**: `44×44` inline SVG hexagon/shield medallion with tier styling (`bronze`, `silver`, `gold`, `teal`) + centered `lucide-react` icon (`20px`); muted/dashed when locked.
2. **`src/lib/gamification.ts`**: Expand `BADGE_DEFS` and `evaluateNewBadges` to 16 badges (+8: `numerical-ninja`, `ethics-pro`, `realism-ready`, `passing-club`, `century-club`, `streak-14`, `mistake-fixer`, `all-rounder`), each with `icon` and `tier`.
3. **`src/pages/ProgressPage.tsx`**: Collapsible Badges section (collapsed by default) with unlocked count, chevron, preview strip of unlocked medallions, and full sorted list (unlocked first) when expanded.
4. **`src/types.ts` & `src/data/questionBank.ts`**: Add `examStyle?: boolean` on `Question`; mark `realism-mock.json` items as `examStyle: true` and include them in matching category/topic pools (deduplicated by `id`). Add original `examStyle: true` realism questions to `numerical.json` and `analytical.json` so every category has exam-style items.
5. **`src/pages/PracticePage.tsx` & `src/pages/TestPage.tsx`**: Show a subtle `"Exam Style"` chip when `question.examStyle` is true.
6. **Verification**: `npm test` and `npm run build` (including `validate-questions.mjs`) must pass.
