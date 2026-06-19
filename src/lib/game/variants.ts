import {
  describeSideContractConstraints,
  isSideContractUnlocked,
  sideContracts,
  type SideContract,
} from "./contracts";
import { getLocalDateKey } from "./dispatch";
import { getLevelById } from "./levels";
import type { AttemptRecord, Chapter } from "./types";

export type GeneratedChallengeVariantStatus = "locked" | "open" | "secured";

export interface VariantFrame {
  id: string;
  titlePrefix: string;
  laneLabel: string;
  briefLead: string;
  directive: string;
  rewardFocus: string;
  sourceInspiration: string;
}

export interface GeneratedChallengeVariant {
  id: string;
  dateKey: string;
  title: string;
  subtitle: string;
  brief: string;
  directive: string;
  rewardFocus: string;
  status: GeneratedChallengeVariantStatus;
  statusLabel: string;
  ctaHref: string;
  ctaLabel: string;
  contractId: string;
  baseLevelId: string;
  chapter: Chapter;
  constraintsText: string;
  sourceInspiration: string;
  tags: string[];
}

export interface BuildGeneratedChallengeVariantsInput {
  date?: Date;
  completedLevelIds?: string[];
  scores?: Record<string, number>;
  attempts?: Pick<AttemptRecord, "contractId" | "passed">[];
  contracts?: SideContract[];
  count?: number;
}

export const variantFrames: VariantFrame[] = [
  {
    id: "clean-room",
    titlePrefix: "Clean Room",
    laneLabel: "accuracy",
    briefLead: "A generated audit drill asks you to rerun the route with tighter proof.",
    directive: "Preserve the expected result while removing hint dependency.",
    rewardFocus: "Best for gold-grade accuracy and no-hint replay trophies.",
    sourceInspiration:
      "Inspired by public SQL validation drills and production data quality reviews.",
  },
  {
    id: "rush-lane",
    titlePrefix: "Rush Lane",
    laneLabel: "speed",
    briefLead:
      "A generated operations sprint turns the base contract into a timed desk pass.",
    directive: "Ship a confident answer path before the simulated queue backs up.",
    rewardFocus: "Best for rapid-dispatch practice and score improvement rewards.",
    sourceInspiration:
      "Inspired by interview-style SQL warmups and support queue triage patterns.",
  },
  {
    id: "variance-hunt",
    titlePrefix: "Variance Hunt",
    laneLabel: "debug",
    briefLead:
      "A generated reconciliation pass looks for the fragile edge in the report route.",
    directive: "Keep joins, filters, and grouped totals stable under stricter review.",
    rewardFocus: "Best for mastery-track progress on weak concept lanes.",
    sourceInspiration:
      "Inspired by public analytics debugging exercises and metric review incidents.",
  },
  {
    id: "access-path",
    titlePrefix: "Access Path",
    laneLabel: "performance",
    briefLead:
      "A generated performance drill frames the mission as an access-path check.",
    directive: "Use the fewest useful moves while keeping the planner story explainable.",
    rewardFocus: "Best for index discipline and performance-lane replay goals.",
    sourceInspiration:
      "Inspired by public index-selection practice and large-scale reporting playbooks.",
  },
];

export function buildGeneratedChallengeVariants(
  input: BuildGeneratedChallengeVariantsInput = {},
): GeneratedChallengeVariant[] {
  const contracts = input.contracts ?? sideContracts;
  if (contracts.length === 0) {
    return [];
  }

  const dateKey = getLocalDateKey(input.date);
  const count = Math.max(1, input.count ?? 3);
  const completed = new Set(input.completedLevelIds ?? []);
  const attempts = input.attempts ?? [];
  const selectedContracts = selectContracts({
    contracts,
    completed,
    attempts,
    dateKey,
    scores: input.scores ?? {},
    count,
  });

  return selectedContracts.map((contract, index) => {
    const frame = pickFrame({ dateKey, contractId: contract.id, index });
    const level = getLevelById(contract.baseLevelId);
    const secured = hasPassedContract(attempts, contract.id);
    const unlocked = isSideContractUnlocked(contract, [...completed]);
    const status: GeneratedChallengeVariantStatus = secured
      ? "secured"
      : unlocked
        ? "open"
        : "locked";

    return {
      id: `variant-${dateKey}-${frame.id}-${contract.id}`,
      dateKey,
      title: `${frame.titlePrefix}: ${contract.title}`,
      subtitle: level
        ? `${level.title} | ${contract.chapter}`
        : `${contract.chapter} contract`,
      brief: `${frame.briefLead} ${contract.brief}`,
      directive: frame.directive,
      rewardFocus: frame.rewardFocus,
      status,
      statusLabel: getStatusLabel(status),
      ctaHref: unlocked
        ? `/play/${contract.baseLevelId}?contract=${contract.id}`
        : `/play/${contract.baseLevelId}`,
      ctaLabel: getCtaLabel(status),
      contractId: contract.id,
      baseLevelId: contract.baseLevelId,
      chapter: contract.chapter,
      constraintsText: describeSideContractConstraints(contract),
      sourceInspiration: `${contract.sourceInspiration} ${frame.sourceInspiration}`,
      tags: [frame.laneLabel, contract.chapter, ...(level?.objectives.slice(0, 2) ?? [])],
    };
  });
}

function selectContracts(input: {
  contracts: SideContract[];
  completed: Set<string>;
  attempts: Pick<AttemptRecord, "contractId" | "passed">[];
  dateKey: string;
  scores: Record<string, number>;
  count: number;
}) {
  const ranked = input.contracts
    .map((contract, index) => ({
      contract,
      index,
      rank:
        getContractPriority({
          contract,
          completed: input.completed,
          attempts: input.attempts,
          scores: input.scores,
        }) *
          100_000 +
        positiveModulo(hashKey(`${input.dateKey}:${contract.id}`), 100_000),
    }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index);

  const selected: SideContract[] = [];
  const usedChapters = new Set<Chapter>();

  for (const item of ranked) {
    if (selected.length >= input.count) {
      break;
    }
    if (usedChapters.has(item.contract.chapter) && ranked.length > input.count) {
      continue;
    }
    selected.push(item.contract);
    usedChapters.add(item.contract.chapter);
  }

  for (const item of ranked) {
    if (selected.length >= input.count) {
      break;
    }
    if (!selected.some((contract) => contract.id === item.contract.id)) {
      selected.push(item.contract);
    }
  }

  return selected;
}

function getContractPriority(input: {
  contract: SideContract;
  completed: Set<string>;
  attempts: Pick<AttemptRecord, "contractId" | "passed">[];
  scores: Record<string, number>;
}) {
  if (hasPassedContract(input.attempts, input.contract.id)) {
    return 3;
  }
  if (input.completed.has(input.contract.baseLevelId)) {
    const bestScore = input.scores[input.contract.baseLevelId] ?? 0;
    return bestScore >= 90 ? 0 : 1;
  }
  return 2;
}

function hasPassedContract(
  attempts: Pick<AttemptRecord, "contractId" | "passed">[],
  contractId: string,
) {
  return attempts.some((attempt) => attempt.contractId === contractId && attempt.passed);
}

function pickFrame(input: { dateKey: string; contractId: string; index: number }) {
  return variantFrames[
    positiveModulo(
      hashKey(`${input.dateKey}:${input.contractId}:${input.index}`),
      variantFrames.length,
    )
  ];
}

function getStatusLabel(status: GeneratedChallengeVariantStatus) {
  const labels: Record<GeneratedChallengeVariantStatus, string> = {
    locked: "Locked",
    open: "Open",
    secured: "Secured",
  };
  return labels[status];
}

function getCtaLabel(status: GeneratedChallengeVariantStatus) {
  if (status === "secured") {
    return "Replay Variant";
  }
  if (status === "open") {
    return "Start Variant";
  }
  return "Open Base Mission";
}

function hashKey(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function positiveModulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}
