# Active State

## Current Roadmap

- [x] Initialize Next.js 16 PWA repo in `D:\01_Workspaces\db-tycoon`.
- [x] Install MVP dependencies with pnpm through Corepack.
- [x] Implement PWA shell, route structure, design tokens, and local UI primitives.
- [x] Implement level registry, SQL/schema/index grading, persistence, and client state.
- [x] Add unit, E2E, and accessibility coverage.
- [x] Run verification for the local MVP scaffold.
- [x] Commit local MVP scaffold.
- [x] Research game-inspired UX, scoring, retention, exploration, assets, and roadmap in `docs/ux-gameplay-research-roadmap.md`.
- [x] Implement first gameplay UX slice: grade tiers, score breakdown, reward preview, dashboard trophy shelf, and best-run badges.
- [x] Fix SQL worker lifecycle so submissions are not canceled by render callback churn.
- [x] Add `run-local.bat` for direct Windows local development startup.
- [x] Add persistent local progression economy: credits, reputation, insight shards, earned badges, and idempotent reward ledger.
- [x] Surface Operator Wallet on dashboard and mission completion modal.
- [x] Add first district explore map pass for Catalog Row, Schema Yard, Join Junction, and Index Industrial Park.
- [x] Add optional side contracts with mastery constraints and contract attempt tracking.
- [x] Add deterministic local Daily Data Dispatch on the dashboard.
- [x] Add dashboard Mastery Tracks for query, schema, join, and index proficiency.
- [x] Add deterministic local Weekly Incident loop on the dashboard.
- [x] Expand original side contract scenarios across core skill lanes.
- [x] Add Office Upgrades as a local economy sink with guarded purchases.
- [x] Add hidden district signal nodes to the level map.
- [x] Add query-plan visualization to the SQL console.
- [x] Add generated local Variant Lab replay routes on the dashboard.

## Latest Session Notes

- The MVP scaffold is implemented as a local-first Next.js 16 PWA with no backend, auth, deployment config, or secrets.
- The first playable loop covers dashboard, level map, mission play, settings, offline fallback, 18 levels, SQL/schema/index grading, IndexedDB persistence, and mobile/desktop E2E coverage.
- Serwist works with Next.js 16 when `next dev` and `next build` are run in explicit webpack mode. Package scripts enforce this.
- UX/gameplay research recommends evolving the mission list into a local-first data operations city with district exploration, explainable multi-axis scoring, grade tiers, credits/reputation, trophy shelf, local daily/weekly challenges, and optional mastery/replay contracts.
- Shipped the first roadmap slice in runtime UI: completion and feedback panels now show grade tier, score breakdown, reward preview, and badges; dashboard/level map surface best-run and trophy signals from local attempts.
- Shipped meta-progression persistence: `recordAttempt` now writes reward ledger events only for first clears, best-score improvements, and badge unlocks, with duplicate event ids ignored.
- The dashboard and completion modal now show the persistent Operator Wallet. E2E verifies that completing a mission persists nonzero wallet rewards.
- The level map now presents chapter districts with progress, open/locked state, concept tags, and locked mission unlock copy while preserving existing play links.
- Side contracts now enforce real replay constraints through `src/lib/game/contracts.ts`; `/play/[levelId]?contract=<id>` reads the contract id after hydration to keep mission pages SSG.
- Daily Data Dispatch now rotates deterministically by local date through `src/lib/game/dispatch.ts`, with no backend, account, streak penalty, or external clock dependency beyond local date.
- Mastery Tracks now summarize concept proficiency from local progress through `src/lib/game/mastery.ts`, including completion, gold-control, platinum, no-hint clears, and next target copy.
- Weekly Incident now rotates deterministically by local week through `src/lib/game/incidents.ts`, reusing side contracts with incident codes, severity labels, and weekly completion detection.
- Side contract coverage was expanded with original replay scenarios across aggregate, join, revenue, duplicate-debugging, SaaS metric, composite-index, reporting-index, and boss-mission lanes.
- Office Upgrades now use `src/lib/game/office.ts` and `purchaseUpgrade` in `src/lib/state/use-game-store.ts`; purchases spend local credits/insight shards, persist owned upgrade ids, and refuse locked/duplicate/unaffordable upgrades.
- Hidden district signals now use `src/lib/game/hidden-nodes.ts` and surface on `/levels` with hidden/revealed/secured states derived from local progress, gold runs, mastered contracts, and office upgrades.
- Query-plan visualization now uses `src/lib/game/query-plan.ts` and the SQL console renders access-path health, scan/search counts, planner stages, and raw SQLite plan lines after query execution.
- Generated challenge variants now use `src/lib/game/variants.ts` and surface as Variant Lab on the dashboard, rotating local replay routes from existing side contracts with locked/open/secured states and real play links.
- Mission content expansion should use public practice archetypes and big-tech-style data operations cases as inspiration only; prompts, datasets, and answer keys must remain original.

## Validation Log

- Passed: `corepack pnpm verify`
- `verify` ran `typecheck`, `lint`, `test`, `build`, and `e2e`.
- Vitest: 13 files, 48 tests passed.
- Playwright: 22 tests passed across desktop Chromium and Pixel 7 viewport.
- Build: Next.js 16.2.9 webpack build passed, generated the Serwist service worker, and kept `/play/[levelId]` as SSG.
- `run-local.bat` was statically checked for existence and `corepack` availability; it intentionally was not launched during verification because it starts a long-running dev server.

## Risks

- Playwright is serialized with `workers: 1` because the Next dev server showed dynamic-route instability under parallel workers.
- Offline reload through a real service worker was not tested in dev because Serwist registration is disabled outside production; the offline fallback route and production service-worker build were verified.
- `public/sql-wasm.wasm` is committed as the browser sql.js runtime asset.
- Proposed game systems should avoid backend, auth, push notifications, punitive streaks, random rewards for core progress, and unlicensed assets during MVP scope.
- No external scenario content has been copied. Future scenario sourcing should remain original and cite/use public practice archetypes only as inspiration.

## Next Action

Recommended next phase: user MVP playtest and feedback pass, then decide whether to add bespoke visual assets, more original scenario packs, or deeper playable generated variants with separate grading rules.
