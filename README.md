# DB Tycoon

DB Tycoon is an EN-first, local-first PWA game for learning relational database development through tycoon-style missions.

The MVP teaches:

- Schema design with entities, primary keys, foreign keys, 1NF, 2NF, and 3NF.
- Real SQL with SELECT, filters, grouping, joins, and revenue reports.
- Indexing through deterministic query-plan feedback and write-cost tradeoffs.

## Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS v4, shadcn-style UI, Radix UI, lucide-react
- Serwist PWA service worker
- React Flow ERD canvas
- CodeMirror SQL editor
- sql.js browser SQLite
- Dexie and Zustand local persistence
- Vitest, Playwright, axe-core

## Commands

```bash
corepack pnpm install
corepack pnpm dev
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test
corepack pnpm build
corepack pnpm e2e
corepack pnpm verify
```

## Routes

- `/`: resume dashboard
- `/levels`: level map
- `/play/[levelId]`: game mission surface
- `/settings`: local settings and reset controls
- `/~offline`: offline fallback

## Local-First Data

The MVP has no backend, no auth, and no cloud sync. Progress is stored in IndexedDB stores for progress, attempts, settings, and snapshots.
