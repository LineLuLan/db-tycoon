# Architecture

## App Shape

DB Tycoon is a single Next.js App Router PWA. All gameplay runs in the browser. The app has no backend, no server actions, and no remote persistence.

## Routes

- `/`: resume dashboard with progress, recommended next mission, and system metrics.
- `/levels`: chapter and level map.
- `/play/[levelId]`: playable mission surface.
- `/settings`: local settings and reset controls.
- `/~offline`: offline fallback page.
- `app/manifest.ts`: PWA metadata.
- `app/sw.ts`: Serwist service worker entry.

## Domain Modules

- `src/lib/game/types.ts`: public game interfaces.
- `src/lib/game/contracts.ts`: side contract definitions, unlock helpers, and replay constraint evaluation.
- `src/lib/game/dispatch.ts`: deterministic local Daily Data Dispatch rotation.
- `src/lib/game/districts.ts`: chapter-to-district metadata for the data-city map.
- `src/lib/game/hidden-nodes.ts`: hidden district signal definitions, reveal/secure conditions, and CTA derivation.
- `src/lib/game/incidents.ts`: deterministic local Weekly Incident rotation and weekly completion checks.
- `src/lib/game/levels.ts`: level registry and unlock helpers.
- `src/lib/game/mastery.ts`: mastery track definitions and proficiency summaries derived from local progress.
- `src/lib/game/office.ts`: office upgrade definitions, unlock checks, affordability checks, and pure purchase reducer.
- `src/lib/game/progression.ts`: grade tiers, score breakdowns, reward previews, and badge derivation.
- `src/lib/game/query-plan.ts`: SQLite query-plan analyzer used to classify scan/search/index planner stages for UI visualization.
- `src/lib/game/scoring.ts`: SQL, schema, index grading and scoring.
- `src/lib/game/schema.ts`: ERD helpers, DDL generation, schema rubric support.
- `src/lib/game/sql.ts`: sql.js runner used by tests and browser logic.
- `src/lib/game/variants.ts`: deterministic local Variant Lab generator that selects side contracts, frames them with generated replay narratives, and derives locked/open/secured CTA state from local progress.

## Client Runtime

- `src/workers/sql.worker.ts` runs sql.js work off the UI thread.
- `src/components/app/sql-console.tsx` keeps the sql.js worker lifecycle independent from render callback churn and calls the latest submit handler through a ref.
- `src/lib/state/use-game-store.ts` owns current profile state through Zustand.
- `src/lib/persistence/db.ts` persists progress, attempts, settings, and snapshots with Dexie.

## Data Model

- `Level`: chapter, difficulty, objectives, brief, starter schema, seed SQL, tasks, hints, scoring.
- `Task`: `schema`, `sql`, or `index`, with validation checks and feedback.
- `PlayerProgression`: credits, reputation, insight shards, earned badges, and idempotent reward ledger entries.
- `GameSave`: local profile id, unlocked levels, scores, progression, purchased office upgrades, attempts, current workspace, and settings.
- IndexedDB stores: `progress`, `attempts`, `settings`, `snapshots`.

## Design Decisions

- SQL grading uses result-set comparison and semantic checks, not raw timing.
- Side contract mode is selected from the browser query string after hydration so `/play/[levelId]` remains statically generated for PWA readiness.
- Index grading combines required index patterns with SQLite `EXPLAIN QUERY PLAN` feedback.
- SQL console visualization parses SQLite plan lines after each final SELECT and renders access-path health without changing grading behavior.
- Schema grading uses rubrics and partial credit instead of exact SQL text matching.
- React Flow is used for ERD interaction, while the schema source of truth remains a serializable `SchemaModel`.
- PWA setup uses Serwist and a generated `public/sw.js`; the source is kept in `src/app/sw.ts`.
- Mission rewards are recorded through idempotent local ledger events: first clear, best-score improvement, and badge-only unlock.
- The district map is an exploration wrapper over the existing sequential curriculum; deep links to `/play/[levelId]` remain unchanged, and side contracts use `?contract=<id>`.
- Hidden district signals are derived from completed levels, gold runs, mastered side contracts, and purchased office upgrades; they do not add persistence and can link back into side-contract replay routes.
- Mastery tracks and incident rotations are derived from local attempts, scores, and completed levels; they add retention goals without introducing accounts, remote clocks, or server persistence.
- Office upgrade purchases spend local credits and insight shards through a guarded client-state action; old saves normalize missing upgrade ids to an empty list.
- Variant Lab challenges are generated from local date, completed levels, scores, attempts, and existing side-contract definitions; they reuse `/play/[levelId]?contract=...` for playable variants and base mission links for locked variants.
