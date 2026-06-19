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
    id: "category-board-audit",
    baseLevelId: "level-003",
    chapter: "Data Apprentice",
    title: "Category Board Audit",
    brief:
      "Reconcile the category count board without hints and keep the aggregate ordering stable.",
    sourceInspiration:
      "Inspired by public aggregate, GROUP BY, and leaderboard-style SQL practice archetypes.",
    constraints: {
      maxHints: 0,
      minScore: 90,
      minTier: "gold",
    },
  },
  {
    id: "paid-orders-clean-room",
    baseLevelId: "level-009",
    chapter: "Query Operator",
    title: "Paid Orders Clean Room",
    brief:
      "Re-run the paid-order ownership report with no hint support and a gold-grade join.",
    sourceInspiration:
      "Inspired by common customer-order join drills and operations queue reporting cases.",
    constraints: {
      maxHints: 0,
      minScore: 90,
      minTier: "gold",
    },
  },
  {
    id: "revenue-drilldown-reconcile",
    baseLevelId: "level-011",
    chapter: "Query Operator",
    title: "Revenue Drilldown Reconcile",
    brief:
      "Replay the CEO revenue board while preserving paid-order filters and stable totals.",
    sourceInspiration:
      "Inspired by public revenue aggregation drills and finance analytics interview patterns.",
    constraints: {
      maxHints: 1,
      minScore: 92,
      minTier: "gold",
    },
  },
  {
    id: "duplicate-multiplier-hunt",
    baseLevelId: "level-012",
    chapter: "Query Operator",
    title: "Duplicate Multiplier Hunt",
    brief:
      "Hunt the accidental join multiplier and prove the product units report stays stable.",
    sourceInspiration:
      "Inspired by public join-debugging questions and data quality incident retrospectives.",
    constraints: {
      maxHints: 1,
      minScore: 90,
      minTier: "gold",
    },
  },
  {
    id: "mrr-board-reconcile",
    baseLevelId: "level-013",
    chapter: "Query Operator",
    title: "MRR Board Reconcile",
    brief:
      "Rebuild the active-plan MRR console without hints before the simulated board review.",
    sourceInspiration:
      "Inspired by public SaaS metric SQL exercises and subscription analytics case studies.",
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
  {
    id: "composite-queue-drill",
    baseLevelId: "level-015",
    chapter: "Performance Tycoon",
    title: "Composite Queue Drill",
    brief:
      "Replay the support queue with one precise composite index and gold-level control.",
    sourceInspiration:
      "Inspired by public composite-index selection drills and support triage data cases.",
    constraints: {
      maxHints: 0,
      minScore: 92,
      minTier: "gold",
    },
  },
  {
    id: "active-plan-fast-path",
    baseLevelId: "level-017",
    chapter: "Performance Tycoon",
    title: "Active Plan Fast Path",
    brief:
      "Keep the active subscription report fast without throwing indexes at every column.",
    sourceInspiration:
      "Inspired by public reporting-index practice and big-tech-style dashboard access paths.",
    constraints: {
      maxHints: 1,
      minScore: 92,
      minTier: "gold",
    },
  },
  {
    id: "launch-war-room",
    baseLevelId: "level-018",
    chapter: "Performance Tycoon",
    title: "Launch War Room",
    brief:
      "Replay the boss mission as a weekly war-room drill with strict score and hint limits.",
    sourceInspiration:
      "Inspired by production-readiness reviews that combine modeling, reporting, and indexing.",
    constraints: {
      maxHints: 1,
      minScore: 94,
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
