import { getUnlockedLevelIds, levels } from "./levels";
import { getGradeTier } from "./progression";
import type { AttemptRecord, Level } from "./types";

export type MasteryTrackStatus = "locked" | "learning" | "proficient" | "mastered";

export interface MasteryTrackDefinition {
  id: string;
  title: string;
  description: string;
  levelIds: string[];
  focusAreas: string[];
  rewardLabel: string;
}

export interface MasteryTrackLevel {
  id: string;
  order: number;
  title: string;
}

export interface MasteryTrackSummary extends MasteryTrackDefinition {
  levels: MasteryTrackLevel[];
  totalLevels: number;
  completedLevels: number;
  unlockedLevels: number;
  percentComplete: number;
  qualityPercent: number;
  goldOrBetter: number;
  platinum: number;
  noHintClears: number;
  bestScore: number;
  averageScore: number;
  status: MasteryTrackStatus;
  statusLabel: string;
  nextLevel?: MasteryTrackLevel;
  nextAction: string;
}

export interface MasteryTrackInput {
  completedLevelIds: string[];
  scores: Record<string, number>;
  attempts: Pick<
    AttemptRecord,
    "levelId" | "passed" | "score" | "hintsUsed" | "elapsedMs"
  >[];
  unlockedLevelIds?: string[];
}

export const masteryTrackDefinitions: MasteryTrackDefinition[] = [
  {
    id: "query-fundamentals",
    title: "Query Fundamentals",
    description: "Projection, filtering, sorting, limits, and first aggregate boards.",
    levelIds: ["level-001", "level-002", "level-003", "level-013"],
    focusAreas: ["SELECT", "WHERE", "GROUP BY", "business metrics"],
    rewardLabel: "Catalog License",
  },
  {
    id: "schema-craft",
    title: "Schema Craft",
    description: "Entities, keys, normalization, and launch-ready relationships.",
    levelIds: [
      "level-004",
      "level-005",
      "level-006",
      "level-007",
      "level-008",
      "level-018",
    ],
    focusAreas: ["entities", "primary keys", "foreign keys", "normal forms"],
    rewardLabel: "Architect Permit",
  },
  {
    id: "join-operations",
    title: "Join Operations",
    description: "Customer, support, revenue, and duplicate-safe join paths.",
    levelIds: ["level-009", "level-010", "level-011", "level-012", "level-018"],
    focusAreas: ["INNER JOIN", "multi-table reports", "aggregation", "debugging"],
    rewardLabel: "Dispatch Authority",
  },
  {
    id: "index-tuning",
    title: "Index Tuning",
    description: "Single-column, composite, write-cost, and launch-day access paths.",
    levelIds: ["level-014", "level-015", "level-016", "level-017", "level-018"],
    focusAreas: ["query plans", "composite indexes", "read/write tradeoffs"],
    rewardLabel: "Performance Charter",
  },
];

const levelsById = new Map(levels.map((level) => [level.id, level]));

export function buildMasteryTracks(input: MasteryTrackInput): MasteryTrackSummary[] {
  const completed = new Set(input.completedLevelIds);
  const unlocked = new Set(
    input.unlockedLevelIds ?? getUnlockedLevelIds(input.completedLevelIds),
  );

  return masteryTrackDefinitions.map((definition) => {
    const trackLevels = getTrackLevels(definition);
    const scoreValues = trackLevels
      .map((level) => input.scores[level.id])
      .filter(isFiniteScore);
    const completedLevels = trackLevels.filter((level) =>
      completed.has(level.id),
    ).length;
    const unlockedLevels = trackLevels.filter((level) => unlocked.has(level.id)).length;
    const goldOrBetter = scoreValues.filter((score) => {
      const tier = getGradeTier(score, true);
      return tier === "gold" || tier === "platinum";
    }).length;
    const platinum = scoreValues.filter(
      (score) => getGradeTier(score, true) === "platinum",
    ).length;
    const noHintClears = countNoHintClears(input.attempts, trackLevels);
    const status = getTrackStatus({
      completedLevels,
      totalLevels: trackLevels.length,
      goldOrBetter,
      unlockedLevels,
    });
    const nextLevel = getNextTrackLevel({
      trackLevels,
      completed,
      unlocked,
      scores: input.scores,
    });

    return {
      ...definition,
      levels: trackLevels.map(toMasteryTrackLevel),
      totalLevels: trackLevels.length,
      completedLevels,
      unlockedLevels,
      percentComplete: toPercent(completedLevels, trackLevels.length),
      qualityPercent: toPercent(goldOrBetter, trackLevels.length),
      goldOrBetter,
      platinum,
      noHintClears,
      bestScore: scoreValues.length === 0 ? 0 : Math.max(...scoreValues),
      averageScore:
        scoreValues.length === 0
          ? 0
          : Math.round(
              scoreValues.reduce((total, score) => total + score, 0) /
                scoreValues.length,
            ),
      status,
      statusLabel: getStatusLabel(status),
      nextLevel: nextLevel ? toMasteryTrackLevel(nextLevel) : undefined,
      nextAction: getNextAction(status, nextLevel),
    };
  });
}

function getTrackLevels(definition: MasteryTrackDefinition) {
  return definition.levelIds.flatMap((levelId) => {
    const level = levelsById.get(levelId);
    return level ? [level] : [];
  });
}

function getTrackStatus(input: {
  completedLevels: number;
  totalLevels: number;
  goldOrBetter: number;
  unlockedLevels: number;
}): MasteryTrackStatus {
  if (input.completedLevels === 0 && input.unlockedLevels === 0) {
    return "locked";
  }
  if (
    input.completedLevels === input.totalLevels &&
    input.goldOrBetter === input.totalLevels
  ) {
    return "mastered";
  }
  if (
    input.completedLevels === input.totalLevels ||
    input.completedLevels / input.totalLevels >= 0.6
  ) {
    return "proficient";
  }
  return "learning";
}

function getNextTrackLevel(input: {
  trackLevels: Level[];
  completed: Set<string>;
  unlocked: Set<string>;
  scores: Record<string, number>;
}) {
  const nextOpenLevel = input.trackLevels.find(
    (level) => input.unlocked.has(level.id) && !input.completed.has(level.id),
  );
  if (nextOpenLevel) {
    return nextOpenLevel;
  }

  const replayForGold = input.trackLevels.find((level) => {
    const score = input.scores[level.id];
    if (!isFiniteScore(score)) {
      return false;
    }
    const tier = getGradeTier(score, true);
    return tier !== "gold" && tier !== "platinum";
  });
  if (replayForGold) {
    return replayForGold;
  }

  return input.trackLevels.find((level) => !input.completed.has(level.id));
}

function getNextAction(status: MasteryTrackStatus, nextLevel: Level | undefined) {
  if (status === "locked") {
    return "Clear earlier missions to open this track.";
  }
  if (nextLevel) {
    return `Next target: ${nextLevel.title}.`;
  }
  if (status === "mastered") {
    return "All gold routes secured.";
  }
  return "Replay weak routes for gold-grade control.";
}

function getStatusLabel(status: MasteryTrackStatus) {
  const labels: Record<MasteryTrackStatus, string> = {
    locked: "Locked",
    learning: "Learning",
    proficient: "Proficient",
    mastered: "Mastered",
  };
  return labels[status];
}

function countNoHintClears(
  attempts: MasteryTrackInput["attempts"],
  trackLevels: Level[],
) {
  const trackLevelIds = new Set(trackLevels.map((level) => level.id));
  return new Set(
    attempts
      .filter(
        (attempt) =>
          attempt.passed &&
          attempt.hintsUsed === 0 &&
          trackLevelIds.has(attempt.levelId),
      )
      .map((attempt) => attempt.levelId),
  ).size;
}

function toMasteryTrackLevel(level: Level): MasteryTrackLevel {
  return {
    id: level.id,
    order: level.order,
    title: level.title,
  };
}

function toPercent(value: number, total: number) {
  if (total === 0) {
    return 0;
  }
  return Math.round((value / total) * 100);
}

function isFiniteScore(score: number | undefined): score is number {
  return typeof score === "number" && Number.isFinite(score);
}
