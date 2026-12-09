# Design: PDF Question Extraction, Inline SVG Abstract Reasoning & KaTeX Math

## Understanding Summary
- **Goal**: Extract all **Professional-level** questions from `CSC 11 - Professional and Sub Professional Levels (v2).pdf · version 1.pdf` into CSE Tutor's offline JSON question banks and Dexie (IndexedDB).
- **Audience**: Personal offline study only (not for public app store distribution).
- **Abstract Reasoning**: Visual figure/pattern items recreated as clean, theme-aware inline SVG diagrams.
- **Quality Gates**: Every question includes 3-step `hints`, specific `whyWrong` per wrong choice, step-by-step `explanation`, `shortcut`, and `source` (for General Info), validated by `scripts/validate-questions.mjs`.

## Assumptions
- All questions are bundled locally in `src/data/questions/*.json` and seeded into Dexie (`CseTutorDB`).
- 100% offline: KaTeX CSS/fonts and SVG diagrams are bundled locally with zero network requests.
- Any ambiguous or unreadable PDF item is flagged `needsReview: true`.

## Architecture & Implementation
1. **KaTeX Math (`src/components/MathText.tsx`)**: Renders `$...$` LaTeX equations via `katex.renderToString()` and continues rendering plain `a/b` fractions cleanly.
2. **Inline SVG Diagrams (`src/components/AbstractDiagram.tsx`)**: Renders optional `svgDiagram` on `Question` and `QuestionChoice` using CSS theme tokens (`currentColor`, `var(--color-primary)`, `var(--color-border)`).
3. **Category-by-Category Extraction**: Inspect PDF layout → extract Professional-level sections → enrich and validate each category (`general-info`, `verbal`, `numerical`, `analytical`).

## Decision Log
| Decision | Alternatives | Rationale |
| --- | --- | --- |
| Verbatim extraction for personal study | Rewrite all questions | Matches personal offline study goal |
| Inline SVG diagrams | Cropped PNG/WebP; text-only | Crisp at all DPIs, tiny size, dark/light mode native |
| KaTeX for complex math | MathML only | Reliable rendering for roots, exponents, fractions, algebra on all Android WebViews |
| Category-by-category enrichment (Option A) | One-shot regex scraper | Prevents silent OCR/answer-key errors and keeps quality gates green |
