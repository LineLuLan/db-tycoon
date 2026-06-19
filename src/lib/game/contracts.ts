import { getGradeTier, type GradeTier, type MissionRewardContext } from "./progression";
import type { Chapter, GradeResult } from "./types";

export interface SideContractConstraints {
  maxHints?: number;
  minScore?: number;
  minTier?: Exclude<GradeTier, "retry">;
}

export interface SideContract {
  id: string;
  baseLevelId: string;
  chapter: Chapter;
  title: string;
  brief: string;
  sourceInspiration: string;
  constraints: SideContractConstraints;
}

export const sideContracts: SideContract[] = [
  {
    id: "catalog-window-sprint",
    baseLevelId: "level-001",
    chapter: "Data Apprentice",
    title: "Window Display Sprint",
    brief:
      "Re-open the product board without hints and keep the catalog projection clean.",
    sourceInspiration:
      "Inspired by public SQL select-column drills and storefront reporting patterns.",
    constraints: {
      maxHints: 0,
      minScore: 90,
      minTier: "gold",
    },
  },
  {
    id: "restock-queue-optimizer",
    baseLevelId: "level-002",
    chapter: "Data Apprentice",
    title: "Restock Queue Optimizer",
    brief:
      "Build a tight low-stock queue like a logistics interview drill: no hints, high score.",
    sourceInspiration:
      "Inspired by public filtering, sorting, and limit practice archetypes.",
    constraints: {
      maxHints: 0,
      minScore: 90,
      minTier: "gold",
    },
  },
  {
    id: "entity-yard-foreman",
    baseLevelId: "level-004",
    chapter: "Schema Architect",
    title: "Entity Yard Foreman",
    brief:
      "Draft the first customer/order schema with no hint support and a gold-grade run.",
    sourceInspiration:
      "Inspired by common system-design data modeling interviews and ERD warmups.",
    constraints: {
      maxHints: 0,
      minScore: 90,
      minTier: "gold",
    },
  },
  {
    id: "email-lookup-fast-lane",
    baseLevelId: "level-014",
    chapter: "Performance Tycoon",
    title: "Email Lookup Fast Lane",
    brief: "Repeat the email lookup incident with one precise index and no hint support.",
    sourceInspiration:
      "Inspired by public index-selection practice and customer-support lookup cases.",
    constraints: {
      maxHints: 0,
      minScore: 90,
      minTier: "gold",
    },
  },
];

export function getSideContractById(contractId: string | undefined) {
  if (!contractId) {
    return undefined;
  }
  return sideContracts.find((contract) => contract.id === contractId);
}

export function getSideContractsForLevel(levelId: string) {
  return sideContracts.filter((contract) => contract.baseLevelId === levelId);
}

export function isSideContractUnlocked(
  contract: SideContract,
  completedLevelIds: string[],
) {
  return completedLevelIds.includes(contract.baseLevelId);
}

export function describeSideContractConstraints(contract: SideContract) {
  const parts: string[] = [];
  if (contract.constraints.maxHints !== undefined) {
    parts.push(`${contract.constraints.maxHints} hint max`);
  }
  if (contract.constraints.minScore !== undefined) {
    parts.push(`${contract.constraints.minScore}+ score`);
  }
  if (contract.constraints.minTier !== undefined) {
    parts.push(`${contract.constraints.minTier} tier`);
  }
  return parts.join(" · ");
}

export function evaluateSideContract(
  grade: GradeResult,
  context: Pick<MissionRewardContext, "hintsUsed" | "elapsedMs">,
  contract: SideContract,
): GradeResult {
  if (!grade.passed) {
    return grade;
  }

  const misses: string[] = [];
  const tier = getGradeTier(grade.score, grade.passed);

  if (
    contract.constraints.maxHints !== undefined &&
    context.hintsUsed > contract.constraints.maxHints
  ) {
    misses.push(
      `Contract allows ${contract.constraints.maxHints} hint(s), but this run used ${context.hintsUsed}.`,
    );
  }

  if (
    contract.constraints.minScore !== undefined &&
    grade.score < contract.constraints.minScore
  ) {
    misses.push(
      `Contract requires ${contract.constraints.minScore}+ score, but this run scored ${grade.score}.`,
    );
  }

  if (
    contract.constraints.minTier !== undefined &&
    !meetsTier(tier, contract.constraints.minTier)
  ) {
    misses.push(
      `Contract requires ${contract.constraints.minTier} tier or better, but this run earned ${tier}.`,
    );
  }

  if (misses.length > 0) {
    return {
      ...grade,
      passed: false,
      feedback: `${contract.title} contract constraints missed.`,
      details: [...grade.details, ...misses],
    };
  }

  return {
    ...grade,
    feedback: `${contract.title} mastered.`,
    details: [
      ...grade.details,
      `Side contract cleared: ${describeSideContractConstraints(contract)}.`,
    ],
  };
}

function meetsTier(actual: GradeTier, required: Exclude<GradeTier, "retry">) {
  const rank: Record<GradeTier, number> = {
    retry: 0,
    bronze: 1,
    silver: 2,
    gold: 3,
    platinum: 4,
  };
  return rank[actual] >= rank[required];
}
