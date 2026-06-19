import { getSideContractById } from "./contracts";
import { getGradeTier } from "./progression";
import type { AttemptRecord, Chapter } from "./types";

export type HiddenDistrictNodeStatus = "hidden" | "revealed" | "secured";

export interface HiddenDistrictNodeRequirement {
  completedLevels?: number;
  goldScores?: number;
  masteredContractIds?: string[];
  purchasedUpgradeIds?: string[];
}

export interface HiddenDistrictNodeDefinition {
  id: string;
  chapter: Chapter;
  title: string;
  codename: string;
  description: string;
  revealRequirement: HiddenDistrictNodeRequirement;
  secureRequirement: HiddenDistrictNodeRequirement;
  contractIds: string[];
  rewardLabel: string;
}

export interface HiddenDistrictNodeView extends HiddenDistrictNodeDefinition {
  status: HiddenDistrictNodeStatus;
  statusLabel: string;
  revealText: string;
  secureText: string;
  ctaHref?: string;
  ctaLabel: string;
}

export interface HiddenDistrictNodeInput {
  completedLevelIds: string[];
  scores: Record<string, number>;
  attempts: Pick<AttemptRecord, "contractId" | "passed">[];
  purchasedOfficeUpgradeIds: string[];
}

export const hiddenDistrictNodeDefinitions: HiddenDistrictNodeDefinition[] = [
  {
    id: "night-market-ledger",
    chapter: "Data Apprentice",
    title: "Night Market Ledger",
    codename: "Signal Cache 01",
    description:
      "A tucked-away catalog audit route appears after the first aggregate board is online.",
    revealRequirement: {
      completedLevels: 3,
    },
    secureRequirement: {
      masteredContractIds: ["category-board-audit"],
    },
    contractIds: ["category-board-audit"],
    rewardLabel: "Unlocks the Catalog Row hidden ledger stamp.",
  },
  {
    id: "blueprint-vault",
    chapter: "Schema Architect",
    title: "Blueprint Vault",
    codename: "Signal Cache 02",
    description:
      "A locked schema planning room opens once the first office station is installed.",
    revealRequirement: {
      completedLevels: 4,
      purchasedUpgradeIds: ["query-wall"],
    },
    secureRequirement: {
      masteredContractIds: ["entity-yard-foreman"],
    },
    contractIds: ["entity-yard-foreman"],
    rewardLabel: "Marks Schema Yard as having a working blueprint archive.",
  },
  {
    id: "dead-letter-platform",
    chapter: "Query Operator",
    title: "Dead Letter Platform",
    codename: "Signal Cache 03",
    description:
      "A duplicate-debugging platform appears after enough gold-grade query routes.",
    revealRequirement: {
      completedLevels: 9,
      goldScores: 4,
    },
    secureRequirement: {
      masteredContractIds: ["paid-orders-clean-room", "duplicate-multiplier-hunt"],
    },
    contractIds: ["paid-orders-clean-room", "duplicate-multiplier-hunt"],
    rewardLabel: "Secures the Join Junction incident-response lane.",
  },
  {
    id: "plan-observatory",
    chapter: "Performance Tycoon",
    title: "Plan Observatory",
    codename: "Signal Cache 04",
    description:
      "A high gantry above the index district opens after schema planning matures.",
    revealRequirement: {
      completedLevels: 14,
      purchasedUpgradeIds: ["schema-workbench"],
    },
    secureRequirement: {
      masteredContractIds: ["email-lookup-fast-lane", "composite-queue-drill"],
    },
    contractIds: ["email-lookup-fast-lane", "composite-queue-drill"],
    rewardLabel: "Flags the performance district for future query-plan visualization.",
  },
];

export function buildHiddenDistrictNodes(
  input: HiddenDistrictNodeInput,
): HiddenDistrictNodeView[] {
  const masteredContractIds = new Set(
    input.attempts
      .filter((attempt) => attempt.passed && attempt.contractId)
      .map((attempt) => attempt.contractId as string),
  );
  const purchasedUpgradeIds = new Set(input.purchasedOfficeUpgradeIds);
  const context = {
    completedLevelCount: input.completedLevelIds.length,
    goldScoreCount: countGoldScores(input.scores),
    masteredContractIds,
    purchasedUpgradeIds,
  };

  return hiddenDistrictNodeDefinitions.map((node) => {
    const secured = requirementMet(node.secureRequirement, context);
    const revealed = secured || requirementMet(node.revealRequirement, context);
    const nextContract = getNextNodeContract(node, masteredContractIds);
    const status: HiddenDistrictNodeStatus = secured
      ? "secured"
      : revealed
        ? "revealed"
        : "hidden";

    return {
      ...node,
      status,
      statusLabel: getStatusLabel(status),
      revealText: describeRequirement(node.revealRequirement),
      secureText: describeRequirement(node.secureRequirement),
      ctaHref:
        revealed && nextContract
          ? `/play/${nextContract.baseLevelId}?contract=${nextContract.id}`
          : undefined,
      ctaLabel:
        status === "hidden"
          ? "Find Signal"
          : status === "secured"
            ? "Replay Signal"
            : "Secure Signal",
    };
  });
}

export function getHiddenNodesForChapter(
  nodes: HiddenDistrictNodeView[],
  chapter: Chapter,
) {
  return nodes.filter((node) => node.chapter === chapter);
}

function requirementMet(
  requirement: HiddenDistrictNodeRequirement,
  context: {
    completedLevelCount: number;
    goldScoreCount: number;
    masteredContractIds: Set<string>;
    purchasedUpgradeIds: Set<string>;
  },
) {
  if (
    requirement.completedLevels !== undefined &&
    context.completedLevelCount < requirement.completedLevels
  ) {
    return false;
  }
  if (
    requirement.goldScores !== undefined &&
    context.goldScoreCount < requirement.goldScores
  ) {
    return false;
  }
  if (
    requirement.masteredContractIds?.some(
      (contractId) => !context.masteredContractIds.has(contractId),
    )
  ) {
    return false;
  }
  if (
    requirement.purchasedUpgradeIds?.some(
      (upgradeId) => !context.purchasedUpgradeIds.has(upgradeId),
    )
  ) {
    return false;
  }
  return true;
}

function describeRequirement(requirement: HiddenDistrictNodeRequirement) {
  const parts: string[] = [];
  if (requirement.completedLevels !== undefined) {
    parts.push(`${requirement.completedLevels} mission clears`);
  }
  if (requirement.goldScores !== undefined) {
    parts.push(`${requirement.goldScores} gold+ runs`);
  }
  if (requirement.masteredContractIds?.length) {
    parts.push(`${requirement.masteredContractIds.length} signal contract(s)`);
  }
  if (requirement.purchasedUpgradeIds?.length) {
    parts.push(`${requirement.purchasedUpgradeIds.length} office upgrade(s)`);
  }
  return parts.join(" · ");
}

function getStatusLabel(status: HiddenDistrictNodeStatus) {
  const labels: Record<HiddenDistrictNodeStatus, string> = {
    hidden: "Hidden",
    revealed: "Revealed",
    secured: "Secured",
  };
  return labels[status];
}

function getNextNodeContract(
  node: HiddenDistrictNodeDefinition,
  masteredContractIds: Set<string>,
) {
  const nextContractId =
    node.contractIds.find((contractId) => !masteredContractIds.has(contractId)) ??
    node.contractIds[0];
  return getSideContractById(nextContractId);
}

function countGoldScores(scores: Record<string, number>) {
  return Object.values(scores).filter((score) => {
    const tier = getGradeTier(score, true);
    return tier === "gold" || tier === "platinum";
  }).length;
}
