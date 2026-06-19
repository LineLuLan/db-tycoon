# Active State

## Current Roadmap

- [x] Initialize Next.js 16 PWA repo in `D:\01_Workspaces\db-tycoon`.
- [x] Install MVP dependencies with pnpm through Corepack.
- [x] Implement PWA shell, route structure, design tokens, and local UI primitives.
- [x] Implement level registry, SQL/schema/index grading, persistence, and client state.
- [x] Add unit, E2E, and accessibility coverage.
- [x] Run verification for the local MVP scaffold.
- [x] Commit local MVP scaffold.

## Latest Session Notes

- The MVP scaffold is implemented as a local-first Next.js 16 PWA with no backend, auth, deployment config, or secrets.
- The first playable loop covers dashboard, level map, mission play, settings, offline fallback, 18 levels, SQL/schema/index grading, IndexedDB persistence, and mobile/desktop E2E coverage.
- Serwist works with Next.js 16 when `next dev` and `next build` are run in explicit webpack mode. Package scripts enforce this.

## Validation Log

- Passed: `corepack pnpm verify`
- `verify` ran `typecheck`, `lint`, `test`, `build`, and `e2e`.
- Vitest: 4 files, 11 tests passed.
- Playwright: 16 tests passed across desktop Chromium and Pixel 7 viewport.
- Build: Next.js 16.2.9 webpack build passed and generated the Serwist service worker.

## Risks

- Playwright is serialized with `workers: 1` because the Next dev server showed dynamic-route instability under parallel workers.
- Offline reload through a real service worker was not tested in dev because Serwist registration is disabled outside production; the offline fallback route and production service-worker build were verified.
- `public/sql-wasm.wasm` is committed as the browser sql.js runtime asset.

## Next Action

Next phase: expand content polish, add richer schema-edit affordances, and perform production-mode offline installability testing.
