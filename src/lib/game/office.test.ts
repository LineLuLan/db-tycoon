import { describe, expect, it } from "vitest";
import {
  buildOfficeUpgrades,
  officeUpgradeDefinitions,
  purchaseOfficeUpgrade,
} from "./office";
import type { PlayerProgression } from "./types";

const richProgression: PlayerProgression = {
  credits: 500,
  reputation: 300,
  insightShards: 3,
  earnedBadges: {
    a: badge("a"),
    b: badge("b"),
    c: badge("c"),
    d: badge("d"),
    e: badge("e"),
    f: badge("f"),
  },
  rewardLedger: [],
};

describe("office upgrades", () => {
  it("builds locked, available, and owned upgrade states", () => {
    const upgrades = buildOfficeUpgrades({
      progression: richProgression,
      completedLevelCount: 4,
      purchasedUpgradeIds: ["query-wall"],
    });

    expect(upgrades.find((upgrade) => upgrade.id === "query-wall")).toMatchObject({
      status: "owned",
      canAfford: false,
    });
    expect(upgrades.find((upgrade) => upgrade.id === "schema-workbench")).toMatchObject({
      status: "available",
      canAfford: true,
      unlockText: "4 missions · 120 reputation · 3 badges",
    });
    expect(upgrades.find((upgrade) => upgrade.id === "index-lab")?.status).toBe(
      "locked",
    );
  });

  it("spends upgrade costs without touching badges or reward history", () => {
    const result = purchaseOfficeUpgrade({
      progression: richProgression,
      completedLevelCount: 4,
      purchasedUpgradeIds: [],
      upgradeId: "schema-workbench",
    });

    const schemaWorkbench = officeUpgradeDefinitions.find(
      (upgrade) => upgrade.id === "schema-workbench",
    );
    expect(result.purchased).toBe(true);
    expect(result.progression.credits).toBe(
      richProgression.credits - schemaWorkbench!.cost.credits,
    );
    expect(result.progression.insightShards).toBe(
      richProgression.insightShards - schemaWorkbench!.cost.insightShards,
    );
    expect(result.progression.earnedBadges).toEqual(richProgression.earnedBadges);
    expect(result.progression.rewardLedger).toEqual(richProgression.rewardLedger);
  });

  it("rejects duplicate, locked, unknown, and unaffordable purchases", () => {
    expect(
      purchaseOfficeUpgrade({
        progression: richProgression,
        completedLevelCount: 4,
        purchasedUpgradeIds: ["schema-workbench"],
        upgradeId: "schema-workbench",
      }).reason,
    ).toBe("already-owned");
    expect(
      purchaseOfficeUpgrade({
        progression: richProgression,
        completedLevelCount: 4,
        purchasedUpgradeIds: [],
        upgradeId: "index-lab",
      }).reason,
    ).toBe("locked");
    expect(
      purchaseOfficeUpgrade({
        progression: richProgression,
        completedLevelCount: 18,
        purchasedUpgradeIds: [],
        upgradeId: "missing",
      }).reason,
    ).toBe("unknown-upgrade");
    expect(
      purchaseOfficeUpgrade({
        progression: {
          ...richProgression,
          credits: 0,
        },
        completedLevelCount: 4,
        purchasedUpgradeIds: [],
        upgradeId: "schema-workbench",
      }).reason,
    ).toBe("insufficient-funds");
  });
});

function badge(id: string) {
  return {
    id,
    badgeId: id,
    label: id,
    description: id,
    levelId: "level-001",
    earnedAt: "2026-06-19T00:00:00.000Z",
    sourceEventId: id,
  };
}
