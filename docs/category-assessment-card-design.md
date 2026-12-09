# Category Assessment Card — Design Specification

## Understanding Summary
- **What is being improved:** The category assessment cards on both **Progress** (`Category Accuracy vs. 80% Target`) and **Test** (`Timed Category Tests`).
- **Why it exists:** Learners currently only see an overall category percentage and cannot tell which sub-topic is dragging their score down or act on it immediately.
- **Who it is for:** CSE Professional exam takers reviewing offline on mobile (Android Capacitor + PWA).
- **Core behavior:** Each category card is expandable (inline accordion) to reveal per-topic accuracy bars (`topicStats`), and tapping any sub-topic jumps **1-tap straight into Practice** for that specific sub-topic.
- **Explicit non-goals:** No backend/cloud sync, no multi-step action sheets on sub-topic taps, no heavy charting libraries.

## Assumptions & Non-Functional Requirements
- **Performance:** Instant 60fps expand/collapse with zero extra IndexedDB queries—reads directly from `state.categoryStats` and `state.topicStats`.
- **Mobile Ergonomics & Accessibility:** All interactive targets ≥ 44px, `aria-expanded` on accordion toggles, color + icon/label indicators (safe across all 4 themes including Rose), and `prefers-reduced-motion` compliance.
- **Update & Data Preservation (for future APK releases):**
  - Increment `versionCode` (e.g., `1` → `2`) and `versionName` (e.g., `"1.0.0"` → `"1.1.0"`) in `android/app/build.gradle`.
  - Keep `applicationId "ph.csetutor.app"` and the same release keystore (`android/app/cse-jhong-release.keystore`) so Android performs an in-place upgrade without wiping `localStorage` or Dexie IndexedDB.

## Decision Log
| Decision | Alternatives Considered | Why Chosen |
|---|---|---|
| Upgrade both Progress & Test category cards | Progress only, Test only | Keeps accuracy insights and timed tests connected |
| Shared inline accordion (`CategoryAssessmentCard`) | Bottom-sheet drawer | Simpler, zero Android WebView overlay edge cases, allows side-by-side comparison |
| 1-tap sub-topic → Practice | Action sheet (Learn vs Practice), read-only | Fastest path from spotting a weakness to fixing it |
| Sort: Weakest (<80%) → Unpracticed → Mastered | Fixed curriculum order | Surfaces highest-impact study targets immediately |

## Final Design
1. **New Component:** `src/components/CategoryAssessmentCard.tsx`
   - Props: `category`, `categoryStat`, `topicStats`, optional `actionButton` (`{ label, onClick }`), optional `defaultExpanded`.
   - **Header Row:** `ProgressRing` (`52px`), category name, `correct/attempted correct`, status chip (`On Target` with check icon when `>= 80%` and `attempted > 0`, else `Target 80%`), optional `actionButton` (with `e.stopPropagation()`), and expand/collapse chevron button.
   - **Expanded Body:** Lists all topics in `category.topics` sorted by Weakest (`<80%`) → Unpracticed (`0` attempts) → Mastered (`>=80%`). Each row is a `>=44px` button with topic name, `% · N Qs` (or `Not practiced`), compact 6px progress bar, and `→` icon navigating to `/practice?category=<cat>&topic=<encodedTopic>`.
2. **Page Integration:**
   - `ProgressPage.tsx`: Uses `CategoryAssessmentCard` for each category.
   - `TestPage.tsx`: Uses `CategoryAssessmentCard` with `actionButton={{ label: 'Start', onClick: ... }}` wired to the existing `ConfirmModal`.
   - `PracticePage.tsx`: Verify `?category=` & `?topic=` URL decoding works cleanly for all topic names.
3. **Verification:** `npm test` and `npm run build` must pass with zero errors.
