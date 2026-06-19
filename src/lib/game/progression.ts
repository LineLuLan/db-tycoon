import type {
  EarnedBadgeRecord,
  GradeResult,
  PlayerProgression,
  ProgressionLedgerEntry,
} from "./types";

export type GradeTier = "retry" | "bronze" | "silver" | "gold" | "platinum";

export type ScoreBreakdownKey = "correctness" | "trust" | "latency" | "storage" | "focus";

export interface ScoreBreakdownItem {
  key: ScoreBreakdownKey;
  label: string;
  value: number;
  max: number;
  detail: string;
}

export interface RewardBadge {
  id: string;
  label: string;
  description: string;
}

export interface MissionRewards {
  credits: number;
  reputation: number;
  insightShards: number;
  badges: RewardBadge[];
}

export interface MissionRewardContext {
  hintsUsed: number;
  elapsedMs: number;
  isFirstCompletion: boolean;
  previousBestScore?: number;
}

export interface MissionRewardLedgerInput {
  levelId: string;
  attemptId: string;
  grade: GradeResult;
  context: MissionRewardContext;
  createdAt: string;
}

const tierMeta: Record<GradeTier, { label: string; description: string }> = {
  retry: {
    label: "Retry",
    description: "The contract is not ready yet.",
  },
  bronze: {
    label: "Bronze",
    description: "The contract passed with learning support.",
  },
  silver: {
    label: "Silver",
    description: "Correct work with solid operational shape.",
  },
  gold: {
    label: "Gold",
    description: "Strong run with low waste and clear execution.",
  },
  platinum: {
    label: "Platinum",
    description: "Near-perfect operator work.",
  },
};

export function getGradeTier(score: number, passed: boolean): GradeTier {
  if (!passed) {
    return "retry";
  }
  if (score >= 98) {
    return "platinum";
  }
  if (score >= 90) {
    return "gold";
  }
  if (score >= 80) {
    return "silver";
  }
  return "bronze";
}

export function getGradeTierLabel(tier: GradeTier) {
  return tierMeta[tier].label;
}

export function getGradeTierDescription(tier: GradeTier) {
  return tierMeta[tier].description;
}

export function buildScoreBreakdown(
  grade: GradeResult,
  context: Pick<MissionRewardContext, "hintsUsed" | "elapsedMs">,
): ScoreBreakdownItem[] {
  const storageControl = clampMetric(100 - grade.storageCost);
  const focus = clampMetric(
    100 - context.hintsUsed * 14 - Math.floor(context.elapsedMs / 30_000) * 4,
  );

  return [
    {
      key: "correctness",
      label: "Correctness",
      value: grade.passed ? 100 : 0,
      max: 100,
      detail: grade.passed ? "Mission target matched." : "Fix the mission target first.",
    },
    {
      key: "trust",
      label: "Trust",
      value: clampMetric(grade.trust),
      max: 100,
      detail: "Result reliability and schema confidence.",
    },
    {
      key: "latency",
      label: "Latency",
      value: clampMetric(grade.latency),
      max: 100,
      detail: "How cleanly the database can reach the answer.",
    },
    {
      key: "storage",
      label: "Storage",
      value: storageControl,
      max: 100,
      detail: "Rewards avoiding unnecessary index and storage cost.",
    },
    {
      key: "focus",
      label: "Focus",
      value: grade.passed ? focus : 0,
      max: 100,
      detail:
        context.hintsUsed === 0 ? "No hints used." : `${context.hintsUsed} hint(s) used.`,
    },
  ];
}

export function calculateMissionRewards(
  grade: GradeResult,
  context: MissionRewardContext,
): MissionRewards {
  const tier = getGradeTier(grade.score, grade.passed);
  if (tier === "retry") {
    return {
      credits: 0,
      reputation: 0,
      insightShards: 0,
      badges: [],
    };
  }

  const tierCredits: Record<Exclude<GradeTier, "retry">, number> = {
    bronze: 40,
    silver: 70,
    gold: 110,
    platinum: 160,
  };
  const firstCompletionBonus = context.isFirstCompletion ? 35 : 0;
  const previousBestScore = context.previousBestScore;
  const improvedBestScore =
    previousBestScore !== undefined && grade.score > previousBestScore;
  const improvementBonus = improvedBestScore
    ? Math.min(30, (grade.score - previousBestScore) * 4)
    : 0;
  const badges = buildRewardBadges(grade, context);

  return {
    credits: context.isFirstCompletion
      ? tierCredits[tier] + firstCompletionBonus
      : improvementBonus,
    reputation: context.isFirstCompletion
      ? Math.max(10, Math.round(grade.score / 2)) + 15
      : Math.max(0, Math.round(improvementBonus / 2)),
    insightShards:
      context.isFirstCompletion && tier === "platinum"
        ? 3
        : context.isFirstCompletion && tier === "gold"
          ? 2
          : context.isFirstCompletion && tier === "silver"
            ? 1
            : 0,
    badges,
  };
}

export function createProgressionLedgerEntry(
  input: MissionRewardLedgerInput,
): ProgressionLedgerEntry | undefined {
  const rewards = calculateMissionRewards(input.grade, input.context);
  const reason = input.context.isFirstCompletion
    ? "first-clear"
    : input.context.previousBestScore !== undefined &&
        input.grade.score > input.context.previousBestScore
      ? "score-improvement"
      : rewards.badges.length > 0
        ? "badge-unlock"
        : undefined;

  if (!input.grade.passed || !reason) {
    return undefined;
  }

  const id =
    reason === "first-clear"
      ? `first-clear:${input.levelId}`
      : reason === "score-improvement"
        ? `score-improvement:${input.levelId}:${input.grade.score}`
        : `badge-unlock:${input.levelId}:${rewards.badges.map((badge) => badge.id).join("+")}`;
  const badges: EarnedBadgeRecord[] = rewards.badges.map((badge) => ({
    id: `${input.levelId}:${badge.id}`,
    badgeId: badge.id,
    label: badge.label,
    description: badge.description,
    levelId: input.levelId,
    earnedAt: input.createdAt,
    sourceEventId: id,
  }));

  return {
    id,
    levelId: input.levelId,
    attemptId: input.attemptId,
    reason,
    score: input.grade.score,
    credits: rewards.credits,
    reputation: rewards.reputation,
    insightShards: rewards.insightShards,
    badges,
    createdAt: input.createdAt,
  };
}

export function applyProgressionLedgerEntry(
  progression: PlayerProgression,
  entry?: ProgressionLedgerEntry,
): PlayerProgression {
  if (!entry || progression.rewardLedger.some((event) => event.id === entry.id)) {
    return progression;
  }

  const earnedBadges = { ...progression.earnedBadges };
  for (const badge of entry.badges) {
    earnedBadges[badge.id] ??= badge;
  }

  return {
    credits: progression.credits + entry.credits,
    reputation: progression.reputation + entry.reputation,
    insightShards: progression.insightShards + entry.insightShards,
    earnedBadges,
    rewardLedger: [...progression.rewardLedger, entry],
  };
}

export function buildRewardBadges(
  grade: GradeResult,
  context: Pick<MissionRewardContext, "hintsUsed" | "elapsedMs" | "isFirstCompletion">,
): RewardBadge[] {
  if (!grade.passed) {
    return [];
  }

  const tier = getGradeTier(grade.score, grade.passed);
  const badges: RewardBadge[] = [];

  if (context.isFirstCompletion) {
    badges.push({
      id: "first-clear",
      label: "First Clear",
      description: "Completed this contract for the first time.",
    });
  }

  if (tier === "gold" || tier === "platinum") {
    badges.push({
      id: `${tier}-operator`,
      label: `${getGradeTierLabel(tier)} Operator`,
      description: getGradeTierDescription(tier),
    });
  }

  if (context.hintsUsed === 0) {
    badges.push({
      id: "no-hint",
      label: "No-Hint Run",
      description: "Solved without opening mission hints.",
    });
  }

  if (context.elapsedMs <= 90_000 && grade.score >= 85) {
    badges.push({
      id: "rapid-dispatch",
      label: "Rapid Dispatch",
      description: "Delivered a strong answer in under 90 seconds.",
    });
  }

  return badges;
}

function clampMetric(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}
