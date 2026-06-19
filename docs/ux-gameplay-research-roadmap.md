# DB Tycoon UX And Gameplay Research Roadmap

Date: 2026-06-19

## TL;DR

DB Tycoon should evolve from a mission list into a small "data operations city" game. Keep the current SQL/schema/index grader as the core skill test, then add a stronger game wrapper:

- A district map where database concepts unlock new parts of the city.
- Multi-axis scoring that makes correctness the gate, then rewards trust, latency, storage cost, clarity, and hint discipline.
- Local-first meta-progression: reputation, credits, achievements, office upgrades, discoveries, and optional challenge contracts.
- Short retention loops that do not require a backend: daily dispatch, weekly incident, trophy shelf, mastery badges, and deterministic rotating challenge seeds.
- More playful assets: map tiles, district buildings, reward badges, client contract cards, sound effects, score-count animations, and query-plan visualizations.

The best near-term slice is: score breakdown + grade tiers + richer completion modal + trophy shelf + first pass of a district map. It improves "game feel" without changing SQL execution, persistence risk, or level content structure too much.

## Current Product Fit

DB Tycoon already has a strong foundation:

- 18 levels across SQL, schema, and indexing.
- Local IndexedDB progress, attempts, settings, and workspace save.
- Deterministic grading and a 0-100 score.
- A dashboard, sequential level map, metrics HUD, hints, and completion modal.

The gap is not "more lessons." The gap is player motivation:

- The player does not yet own or grow anything.
- The map is sequential but not exploratory.
- Scores exist but do not expose mastery or optimization goals.
- Attempts are stored but not converted into meaningful progress, trophies, discoveries, or replay reasons.
- The UI reads as a polished training app more than a game.

## Research Method

Depth: Deep product/game benchmark.

Sources used:

- Official/store pages and developer pages for core game facts.
- Academic and design sources for motivation, flow, and progression.
- Asset library pages for licensing and practical asset direction.
- Existing DB Tycoon source and project memory for implementation fit.

## Benchmarked Games And Transferable Ideas

| Game | What it does well | Transfer to DB Tycoon |
| --- | --- | --- |
| Factorio | Turns resource bottlenecks into automation, tech, and infrastructure goals. Official page emphasizes mining, research, infrastructure, automation, and management. | Make schemas, indexes, and query plans feel like infrastructure upgrades in a growing data city. Sources: [Factorio](https://www.factorio.com/) |
| Stardew Valley | Long-term retention through festivals, mastery, prize tickets, world map improvements, dynamic dialogue, and many optional goals. | Add local recurring "Data Festivals", prize tickets, mastery perks, and small narrative reactions after milestones. Source: [Stardew Valley 1.6 changelog](https://www.stardewvalley.net/stardew-valley-1-6-update-full-changelog/) |
| Slay the Spire | Strong replayability through procedural levels, many cards/items, unlockables, and run-specific choices. | Add optional contract modifiers and "perk cards" for challenge runs without making the core curriculum random. Source: [Slay the Spire press kit](https://www.megacrit.com/press-kits/slay-the-spire/) |
| Hades | Replays keep advancing story, builds, and difficulty. The FAQ calls out run variety, story events, permanent progression, and difficulty modifiers. | Make failed or imperfect attempts still advance narrative/logbook discoveries, while mastery unlocks harder modifiers. Source: [Hades FAQ](https://www.supergiantgames.com/blog/hades-faq/) |
| Papers, Please | One compact work surface becomes tense and memorable through rule changes, discrepancy checks, daily reports, and tactile document handling. | Turn data validation missions into "audit desk" jobs: compare requirements, schema, result rows, and query plans with physical-feeling evidence cards. Source: [Papers, Please devlog mirror](https://fguillen.github.io/PapersPleaseDevlogScrap/) |
| Return of the Obra Dinn | A minimal visual style supports investigation, logbook deduction, and discovery. | Add an investigation-style "casebook" for hidden data anomalies, lineage clues, and concept discoveries. Source: [Return of the Obra Dinn](https://obradinn.com/) |
| Outer Wilds | Exploration is driven by curiosity and knowledge gates, not XP gates. Locations change over time and tools help reveal clues. | Add an Explore mode where solving missions reveals clues, unlocks datasets, and opens new district nodes. Source: [Outer Wilds](https://www.mobiusdigitalgames.com/outer-wilds.html) |
| Into the Breach | Clear constraints, telegraphed threats, compact tactical decisions, and high replayability from generated challenges. | Make query-plan threats visible before submit: full scan warnings, duplicate rows, missing keys, excess indexes. Source: [Into the Breach](https://subsetgames.com/itb.html) |
| Human Resource Machine | Teaches programming by gradually adding commands, promotions, and optional optimization challenges. | Unlock SQL concepts one at a time, then add optional "fewest clauses" and "fastest plan" challenges after pass. Source: [Human Resource Machine](https://tomorrowcorporation.com/humanresourcemachine) |
| Opus Magnum | Open-ended puzzle solutions are compared by cost, cycles, and area, with social/local optimization appeal. | Add local histograms and badges for score, latency, storage cost, and clarity so replay is about optimization, not just pass/fail. Source: [Opus Magnum](https://www.zachtronics.com/opus-magnum/) |
| Bitburner | Programming becomes an incremental RPG where scripts automate gameplay and unlock broader systems. | Later phase: "Automation Lab" where players save useful query snippets/macros and unlock local analysis tools. Source: [Bitburner on Steam](https://store.steampowered.com/app/1812820/Bitburner/) |
| Mini Motorways | Simple drawing grows into system management through changing demand and upgrade choices. | Reframe ERD and index work as keeping traffic flowing through data pipelines. Source: [Mini Motorways](https://dinopoloclub.com/games/mini-motorways/) |
| Dorfromantik | Tile placement, quests, high scores, and unlockable tiles make a calm puzzle replayable. | Use district tiles and completion quests: finish 3 JOIN missions to reveal Join Junction, earn decorative tiles for perfect passes. Source: [Dorfromantik](https://www.toukana.com/dorfromantik) |
| Balatro | Arithmetic feels exciting through visible combo triggers and escalating score feedback. | Make SQL scoring "pop": clause combo, join chain, plan bonus, no-hint multiplier, cost savings. Source: [Balatro](https://www.playbalatro.com/) |
| Vampire Survivors | Minimal moment-to-moment input plus gold/meta-upgrades makes short runs rewarding. | Add 3-5 minute "Incident Run" mode: solve small data tickets quickly, earn credits for cosmetics and tools. Source: [Vampire Survivors](https://poncle.games/vampire-survivors) |
| Animal Crossing: New Horizons | Long-term ownership through exploring, creating, customizing, and routine check-ins. | Add a data office/trophy room with unlocked decorations, certificates, and client mementos. Source: [Nintendo news listing](https://animalcrossing.nintendo.com/new-horizons/news/) |

## Design Theory Synthesis

Two principles matter most for DB Tycoon:

1. Support autonomy, competence, and relatedness. A self-determination theory study found that in-game autonomy, competence, and relatedness predicted enjoyment and future play. DB Tycoon can support this locally through player choice, mastery feedback, and social-feeling comparisons without requiring online multiplayer. Source: [Ryan, Rigby, Przybylski 2006 PDF](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf)
2. Keep the player in flow. Flow comes from balancing challenge with skill, with clear goals and immediate feedback. DB Tycoon should make every mission answer: what am I trying to improve, what changed after submit, what should I try next? Source: [Game Design Toolkit: Flow Theory](https://tkdev.dss.cloud/gamedesign/toolkit/flow-theory/)

Progression should be hybrid, not just XP. A 2025 progression taxonomy identifies skill, XP, item, narrative, social, and hybrid progression. DB Tycoon maps naturally to hybrid progression: skill mastery, local reputation XP, cosmetic/tool unlocks, story/client progression, and local comparison metrics. Source: [Pathways to Mastery](https://www.intechopen.com/chapters/1221745)

## Proposed Product Fantasy

Player fantasy:

> You are building the operating system of a growing data city. Every query clears a bottleneck. Every schema stabilizes a business. Every index opens a faster route. The city visibly improves because you understand databases better.

This keeps the learning goal intact while giving players something to own.

## Core Loop

1. Pick a contract from a district.
2. Inspect the client brief, data, schema map, and current system metrics.
3. Build or fix SQL/schema/index work.
4. Submit and receive deterministic feedback.
5. Earn score, credits, reputation, badges, and discoveries.
6. Unlock a new district, side contract, cosmetic, harder variant, or casebook clue.
7. Choose: continue story path, optimize old mission, explore a side node, or run a daily dispatch.

## Scoring System

Keep correctness as the hard gate. Then make the score explainable and replayable.

Recommended player-facing categories:

- Trust: correct result, correct schema constraints, no broken assumptions.
- Latency: efficient plan, targeted filters, useful index access path.
- Storage: few/no unnecessary indexes, reasonable schema shape.
- Clarity: expected aliases, readable output, narrow column selection, clean DDL.
- Focus: fewer hints, fewer attempts, optional time bonus for short challenge modes only.

Recommended tiers:

- Bronze: passed with learning support.
- Silver: correct and reasonably efficient.
- Gold: high score with low hint use.
- Platinum: perfect or near-perfect, no hint, strong optimization.

Recommended reward currencies:

- Credits: earned from completed work, spent on office/district cosmetics and non-power unlocks.
- Reputation: profile XP that unlocks chapters, mastery tracks, and harder contracts.
- Insight Shards: earned from first-time concept mastery, spent on optional deep-dive hints or concept cards.

Important safety/design note: avoid punishment-heavy streaks or gambling-style random rewards. Let daily/weekly loops be optional bonuses, not chores.

## Retention Systems

High-confidence systems for local-first MVP:

- Daily Data Dispatch: one deterministic local challenge per date from a small pool. No backend needed.
- Weekly Incident: a longer local scenario with a rotating modifier, such as "low storage budget" or "no hints".
- Trophy Shelf: visible certificates for first pass, gold pass, no-hint pass, and optimization records.
- Mastery Tracks: SELECT, WHERE, GROUP BY, JOIN, Normalization, Foreign Keys, Indexes, Query Plans.
- Casebook: every new concept unlocks a short "field note" with example, anti-pattern, and replay link.
- Office Upgrades: cosmetic station upgrades bought with credits: console skin, badge frame, map tile skin, SQL cursor skin, completion stamp.
- Boss Audits: chapter-ending missions remixing prior concepts, with multi-task score breakdown.
- Replay Contracts: old levels get alternate constraints after completion, such as "no SELECT *", "under 1 hint", "single index only".

## Exploration System

Replace or augment the flat level map with a district map.

District concept:

- Catalog Row: SELECT, WHERE, ORDER BY.
- Schema Yard: tables, primary keys, 1NF, foreign keys.
- Join Junction: joins, bridge tables, aggregation.
- Index Industrial Park: indexes, plans, write cost, storage tradeoffs.
- Warehouse Bay: larger analytics-style missions.
- Reliability Tower: debugging, constraints, data quality, migrations as read-only simulations.

Exploration mechanics:

- Main path stays curriculum-safe.
- Side nodes unlock after concept mastery, not random grind.
- Hidden nodes appear when a player earns a badge or notices a clue.
- Districts can visually fill in as completed: lights on, roads connected, data lines flowing.
- Discoveries are local collectibles: "found data anomaly", "fixed missing FK", "first plan used index".

## Asset Direction

Recommended style:

- Operator console base for readability and developer credibility.
- Board-game/district map layer for game feel.
- Pixel or low-poly accent assets for rewards and map tiles, used sparingly.
- Animated stamps, badge flips, score count-up, and plan-route highlights for "juice".

Asset candidates:

- [Kenney](https://kenney.nl/) for CC0-style game assets, UI, icons, audio, and prototyping packs. The site advertises thousands of free game assets.
- [Game-icons.net](https://game-icons.net/) for SVG/PNG game icons under CC BY 3.0. Good for badges and achievement symbols if attribution is handled.
- [3dicons](https://3dicons.co/) for CC0 3D icon-style reward and empty-state imagery.
- [itch.io sci-fi UI assets](https://itch.io/game-assets/free/tag-science-fiction/tag-user-interface) for optional paid/free UI inspiration. Verify every license before committing assets.
- Custom generated bitmap hero/district art can work if we need a unique "data city" identity, but keep source prompts and generated outputs in repo with clear ownership notes.

Initial asset set to design:

- 6 district tiles.
- 12 achievement badges.
- 4 contract card frames.
- 4 completion stamps: Passed, Optimized, No Hint, Boss Clear.
- 1 trophy shelf/office panel.
- 1 query-plan route visualization style.
- 6 short UI sounds with a settings toggle: submit, pass, fail, unlock, badge, map reveal.

## Implementation Roadmap

### Phase 1: Make Existing Missions Feel Like A Game

Scope:

- Add score breakdown UI to completion modal and feedback panel.
- Add grade tiers and rewards after pass.
- Add visual/audio feedback with reduced-motion support and settings control.
- Add trophy shelf to dashboard using existing attempts and scores.
- Add local "best run" badges per level.

Files likely involved:

- `src/lib/game/scoring.ts`
- `src/lib/game/types.ts`
- `src/lib/state/use-game-store.ts`
- `src/lib/persistence/db.ts`
- `src/components/app/play-client.tsx`
- `src/components/app/metrics-hud.tsx`
- `src/components/app/home-dashboard.tsx`
- Tests in `src/lib/game/*.test.ts`

Acceptance criteria:

- Existing levels still pass tests.
- Score is more explainable but remains deterministic.
- Player can see what improved after a replay.
- Reduced motion and muted sound settings are respected.

### Phase 2: Meta-Progression

Scope:

- Extend local save with profile XP, credits, achievements, discoveries, and cosmetic unlocks.
- Add pure functions for reward calculation and achievement unlocks.
- Add tests for idempotent attempt recording and reward calculation.

Architecture candidates:

- `src/lib/game/progression.ts`
- `src/lib/game/achievements.ts`
- `src/lib/game/rewards.ts`

Acceptance criteria:

- Replaying a level cannot duplicate first-clear rewards.
- Best-score improvements can grant improvement rewards once.
- Reset local progress still clears all local-only progression.

### Phase 3: District Explore Map

Scope:

- Redesign level map into districts and nodes.
- Keep sequential unlock rules for core curriculum.
- Add optional side contracts unlocked by badges or district progress.
- Add map reveal animation and accessible list fallback.

Acceptance criteria:

- Keyboard and screen reader users can navigate every node.
- Locked nodes explain unlock requirements.
- Existing deep links to `/play/[levelId]` still work.

### Phase 4: Local Retention Loops

Scope:

- Daily Data Dispatch and Weekly Incident with deterministic seed generation.
- Trophy shelf filters and mastery track screen.
- Optional reminder copy inside app only. Do not add push notifications unless explicitly scoped later.

Acceptance criteria:

- No backend, no account, no clock-sensitive data risk.
- Dates are computed locally and gracefully handle missed days.
- Streaks are positive-only bonuses, never punitive.

### Phase 5: Advanced Challenge And Explore Content

Scope:

- Boss audits.
- Generated challenge variants from level templates.
- Query-plan visualizer.
- Automation Lab for saved snippets/macros.

Acceptance criteria:

- Generated challenges have golden tests or fixtures.
- No challenge asks for unsafe SQL/data mutation beyond local sandbox expectations.
- SQL execution remains browser-local through sql.js.

## Suggested First Build Slice

Build Phase 1 first:

1. Add `GradeTier` and `ScoreBreakdown`.
2. Show breakdown in `MetricsHud`, feedback, and completion modal.
3. Add reward preview: credits, reputation, badge candidate.
4. Add dashboard trophy shelf from existing attempts and best scores.
5. Add 12 badge icons using lucide first, then external asset pack only if needed.

This is small enough to verify with `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and targeted Playwright checks.

## Risks And Guardrails

- Do not turn learning into grind. Rewards should reinforce mastery, not replace it.
- Do not use random rewards for core progress. Keep grading deterministic and explainable.
- Do not add backend, auth, cloud sync, payments, or push notification scope during MVP UX work.
- Do not use external art without license review and attribution plan.
- Keep all persistence local and idempotent. A replay must not duplicate one-time rewards.
- Keep UI accessible: keyboard navigation, visible focus, sufficient contrast, reduced motion, and non-color-only status.

## Source Evaluation

High confidence:

- Official/developer sources for game feature descriptions: Factorio, Slay the Spire, Hades, Outer Wilds, Into the Breach, Human Resource Machine, Opus Magnum, Mini Motorways, Dorfromantik, Balatro, Vampire Survivors.
- Academic/design sources for motivation, progression, and flow.

Medium confidence:

- Papers, Please devlog mirror. It mirrors developer posts and is useful for design-process details, but it is not the primary original forum.
- Nintendo JS-heavy page. The accessible captured source was limited, so Animal Crossing is used only for broad customization/routine inspiration.

Open questions:

- Whether DB Tycoon should lean more "cozy data city" or "ops command center." Current product brief says dense database command center, so the recommended hybrid is command center first, board-game map second.
- Whether sound effects should ship in MVP. They add game feel but need a settings toggle and careful accessibility defaults.
- Whether generated visual assets should be committed now or delayed until the interaction systems are implemented.
