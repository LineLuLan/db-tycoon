import type { PlayerProgression } from "./types";

export type OfficeUpgradeCategory = "operations" | "insight" | "performance";
export type OfficeUpgradeStatus = "locked" | "available" | "owned";

export interface OfficeUpgradeCost {
  credits: number;
  insightShards: number;
}

export interface OfficeUpgradeUnlock {
  completedLevels: number;
  reputation: number;
  badges: number;
}

export interface OfficeUpgradeDefinition {
  id: string;
  title: string;
  category: OfficeUpgradeCategory;
  description: string;
  benefit: string;
  cost: OfficeUpgradeCost;
  unlock: OfficeUpgradeUnlock;
}

export interface OfficeUpgradeView extends OfficeUpgradeDefinition {
  status: OfficeUpgradeStatus;
  canAfford: boolean;
  unlockText: string;
}

export interface OfficeUpgradePurchaseResult {
  progression: PlayerProgression;
  purchased: boolean;
  reason?: "already-owned" | "locked" | "insufficient-funds" | "unknown-upgrade";
}

export const officeUpgradeDefinitions: OfficeUpgradeDefinition[] = [
  {
    id: "query-wall",
    title: "Query Wall",
    category: "operations",
    description: "A live board for tracking open SQL routes and next dispatch targets.",
    benefit: "Turns early credits into a visible operations base.",
    cost: {
      credits: 120,
      insightShards: 0,
    },
    unlock: {
      completedLevels: 1,
      reputation: 30,
      badges: 1,
    },
  },
  {
    id: "schema-workbench",
    title: "Schema Workbench",
    category: "insight",
    description: "A planning bench for entity relationships, keys, and normalization passes.",
    benefit: "Signals stronger schema practice after the first architecture clears.",
    cost: {
      credits: 240,
      insightShards: 1,
    },
    unlock: {
      completedLevels: 4,
      reputation: 120,
      badges: 3,
    },
  },
  {
    id: "index-lab",
    title: "Index Lab",
    category: "performance",
    description: "A compact performance station for access-path drills and index tradeoffs.",
    benefit: "Creates a long-range sink for performance mastery rewards.",
    cost: {
      credits: 420,
      insightShards: 2,
    },
    unlock: {
      completedLevels: 10,
      reputation: 260,
      badges: 6,
    },
  },
];

export function buildOfficeUpgrades(input: {
  progression: PlayerProgression;
  completedLevelCount: number;
  purchasedUpgradeIds: string[];
}): OfficeUpgradeView[] {
  const purchased = new Set(input.purchasedUpgradeIds);
  const badgeCount = Object.keys(input.progression.earnedBadges).length;

  return officeUpgradeDefinitions.map((upgrade) => {
    const status = purchased.has(upgrade.id)
      ? "owned"
      : isUpgradeUnlocked(upgrade, {
            completedLevelCount: input.completedLevelCount,
            reputation: input.progression.reputation,
            badgeCount,
          })
        ? "available"
        : "locked";

    return {
      ...upgrade,
      status,
      canAfford:
        status === "available" &&
        input.progression.credits >= upgrade.cost.credits &&
        input.progression.insightShards >= upgrade.cost.insightShards,
      unlockText: getUnlockText(upgrade),
    };
  });
}

export function purchaseOfficeUpgrade(input: {
  progression: PlayerProgression;
  completedLevelCount: number;
  purchasedUpgradeIds: string[];
  upgradeId: string;
}): OfficeUpgradePurchaseResult {
  const upgrade = officeUpgradeDefinitions.find(
    (candidate) => candidate.id === input.upgradeId,
  );
  if (!upgrade) {
    return {
      progression: input.progression,
      purchased: false,
      reason: "unknown-upgrade",
    };
  }

  if (input.purchasedUpgradeIds.includes(upgrade.id)) {
    return {
      progression: input.progression,
      purchased: false,
      reason: "already-owned",
    };
  }

  const badgeCount = Object.keys(input.progression.earnedBadges).length;
  if (
    !isUpgradeUnlocked(upgrade, {
      completedLevelCount: input.completedLevelCount,
      reputation: input.progression.reputation,
      badgeCount,
    })
  ) {
    return {
      progression: input.progression,
      purchased: false,
      reason: "locked",
    };
  }

  if (
    input.progression.credits < upgrade.cost.credits ||
    input.progression.insightShards < upgrade.cost.insightShards
  ) {
    return {
      progression: input.progression,
      purchased: false,
      reason: "insufficient-funds",
    };
  }

  return {
    progression: {
      ...input.progression,
      credits: input.progression.credits - upgrade.cost.credits,
      insightShards: input.progression.insightShards - upgrade.cost.insightShards,
    },
    purchased: true,
  };
}

function isUpgradeUnlocked(
  upgrade: OfficeUpgradeDefinition,
  input: { completedLevelCount: number; reputation: number; badgeCount: number },
) {
  return (
    input.completedLevelCount >= upgrade.unlock.completedLevels &&
    input.reputation >= upgrade.unlock.reputation &&
    input.badgeCount >= upgrade.unlock.badges
  );
}

function getUnlockText(upgrade: OfficeUpgradeDefinition) {
  return `${upgrade.unlock.completedLevels} missions · ${upgrade.unlock.reputation} reputation · ${upgrade.unlock.badges} badges`;
}
