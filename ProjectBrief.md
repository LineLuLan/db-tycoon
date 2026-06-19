# Project Brief

## Product

DB Tycoon is an EN-first, local-first PWA game for learning database development. Players run a fictional data operations business and complete missions involving schema design, real SQL queries, JOINs, and indexing.

## Target Users

- Early backend developers learning relational databases.
- Bootcamp and university students who need retrieval practice with SQL and schema design.
- Self-taught developers who want feedback without needing a cloud database.

## MVP Scope

- Playable PWA with offline-ready shell.
- 18 levels across 4 chapters: Data Apprentice, Schema Architect, Query Operator, Performance Tycoon.
- Browser-local SQLite execution with sql.js.
- Local progress, attempts, settings, and snapshots stored in IndexedDB.
- Game screen with mission briefing, ERD canvas, SQL editor, result table, metrics HUD, feedback panel, hints, and completion modal.
- Deterministic grading for SQL result matching, schema rubrics, and index rubrics.
- Query-plan visualization that explains SQLite scan/search/index behavior during SQL attempts.
- Game-like progression slice with explainable score breakdowns, grade tiers, reward previews, trophy shelf, and best-run badges.
- Persistent local economy with credits, reputation, insight shards, earned badges, and an idempotent reward ledger.
- Office upgrades that spend local rewards on visible local base progression.
- District-style level map with hidden signal nodes that frames chapters as explorable data-city areas while preserving sequential unlocks.
- Mastery tracks that summarize concept proficiency across query, schema, join, and index lanes.
- Optional side contracts with mastery constraints, expanded original replay scenarios, deterministic local Daily Data Dispatch, and Weekly Incident loops.
- Generated local Variant Lab routes that remix side contracts into replayable daily challenge variants without adding backend state.

## Success Criteria

- A player can complete the first 3 SQL levels without external setup.
- A player can complete at least one schema level using the ERD editor.
- A player can complete at least one index level and see plan-based feedback.
- Progress persists after reload.
- The app builds locally and has unit/E2E/accessibility checks.

## Tech Stack

- Next.js 16 App Router, React 19, TypeScript.
- Tailwind CSS v4, shadcn-style primitives, Radix UI, lucide-react.
- Serwist for PWA service worker support.
- React Flow for ERD canvas.
- CodeMirror SQL for query editing.
- sql.js for browser SQLite.
- Dexie and Zustand for local-first persistence/state.
- Vitest, Playwright, axe-core for verification.

## Constraints

- No backend, auth, payments, cloud sync, multiplayer, AI tutor, or production deployment in MVP.
- No secrets or environment files required for local development.
- Design should feel like a dense database command center, not a marketing landing page.
- New mission ideas may draw inspiration from public SQL practice archetypes, interview-style drills, and big-tech data operations case studies, but prompts, datasets, and solutions must be original rather than copied from proprietary sources.
