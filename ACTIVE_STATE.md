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

## Latest Session Notes

- The MVP scaffold is implemented as a local-first Next.js 16 PWA with no backend, auth, deployment config, or secrets.
- The first playable loop covers dashboard, level map, mission play, settings, offline fallback, 18 levels, SQL/schema/index grading, IndexedDB persistence, and mobile/desktop E2E coverage.
- Serwist works with Next.js 16 when `next dev` and `next build` are run in explicit webpack mode. Package scripts enforce this.
- UX/gameplay research recommends evolving the mission list into a local-first data operations city with district exploration, explainable multi-axis scoring, grade tiers, credits/reputation, trophy shelf, local daily/weekly challenges, and optional mastery/replay contracts.
- Shipped the first roadmap slice in runtime UI: completion and feedback panels now show grade tier, score breakdown, reward preview, and badges; dashboard/level map surface best-run and trophy signals from local attempts.
- Mission content expansion should use public practice archetypes and big-tech-style data operations cases as inspiration only; prompts, datasets, and answer keys must remain original.

## Validation Log

- Passed: `corepack pnpm verify`
- `verify` ran `typecheck`, `lint`, `test`, `build`, and `e2e`.
- Vitest: 5 files, 16 tests passed.
- Playwright: 16 tests passed across desktop Chromium and Pixel 7 viewport.
- Build: Next.js 16.2.9 webpack build passed and generated the Serwist service worker.
- `run-local.bat` was statically checked for existence and `corepack` availability; it intentionally was not launched during verification because it starts a long-running dev server.

## Risks

- Playwright is serialized with `workers: 1` because the Next dev server showed dynamic-route instability under parallel workers.
- Offline reload through a real service worker was not tested in dev because Serwist registration is disabled outside production; the offline fallback route and production service-worker build were verified.
- `public/sql-wasm.wasm` is committed as the browser sql.js runtime asset.
- Proposed game systems should avoid backend, auth, push notifications, punitive streaks, random rewards for core progress, and unlicensed assets during MVP scope.
- Credits, reputation, insight shards, and badges are currently derived reward previews, not a persisted economy ledger.

## Next Action

Recommended next phase: implement the exploration layer from `docs/ux-gameplay-research-roadmap.md`: district map, optional side contracts, persistent local economy ledger, and mastery/replay contracts with original scenario content inspired by public SQL practice and real data operations patterns.
