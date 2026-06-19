# DB Tycoon Agent Notes

This repo follows the autonomous founder engineer workflow:

- Read `ProjectBrief.md`, `Architecture.md`, and `ACTIVE_STATE.md` before meaningful work.
- Keep the MVP EN-first, local-first, and PWA-ready.
- Avoid backend, auth, payments, cloud sync, deployment writes, and secrets unless explicitly scoped.
- Update `ACTIVE_STATE.md` after meaningful implementation or verification changes.
- Use local verification before completion: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and E2E when practical.

## Product Guardrails

- The game teaches database fundamentals through tycoon-style operations, not passive lessons.
- Every level should add one new concept or deliberately remix prior concepts.
- Grading must be friendly, deterministic, and explainable.
- SQL execution stays browser-local through sql.js.
- Progress stays local through IndexedDB.

## Engineering Guardrails

- Keep domain logic in `src/lib/game`.
- Keep browser persistence in `src/lib/persistence` and client state in `src/lib/state`.
- Keep UI components accessible and keyboard reachable.
- Use direct tests for graders and level content before expanding features.
