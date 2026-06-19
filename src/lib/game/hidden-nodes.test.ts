import { describe, expect, it } from "vitest";
import {
  buildHiddenDistrictNodes,
  getHiddenNodesForChapter,
} from "./hidden-nodes";

describe("hidden district nodes", () => {
  it("keeps signal caches hidden before reveal requirements are met", () => {
    const nodes = buildHiddenDistrictNodes({
      completedLevelIds: [],
      scores: {},
      attempts: [],
      purchasedOfficeUpgradeIds: [],
    });

    expect(nodes.every((node) => node.status === "hidden")).toBe(true);
    expect(nodes.find((node) => node.id === "night-market-ledger")).toMatchObject({
      statusLabel: "Hidden",
      ctaHref: undefined,
      ctaLabel: "Find Signal",
    });
  });

  it("reveals a node once progress requirements are met", () => {
    const nodes = buildHiddenDistrictNodes({
      completedLevelIds: ["level-001", "level-002", "level-003"],
      scores: {
        "level-001": 91,
        "level-002": 92,
        "level-003": 93,
      },
      attempts: [],
      purchasedOfficeUpgradeIds: [],
    });

    expect(nodes.find((node) => node.id === "night-market-ledger")).toMatchObject({
      status: "revealed",
      ctaHref: "/play/level-003?contract=category-board-audit",
      ctaLabel: "Secure Signal",
      revealText: "3 mission clears",
      secureText: "1 signal contract(s)",
    });
  });

  it("marks a revealed node secured after required contracts are mastered", () => {
    const nodes = buildHiddenDistrictNodes({
      completedLevelIds: ["level-001", "level-002", "level-003"],
      scores: {
        "level-001": 91,
        "level-002": 92,
        "level-003": 93,
      },
      attempts: [
        {
          contractId: "category-board-audit",
          passed: true,
        },
      ],
      purchasedOfficeUpgradeIds: [],
    });

    expect(nodes.find((node) => node.id === "night-market-ledger")).toMatchObject({
      status: "secured",
      statusLabel: "Secured",
      ctaLabel: "Replay Signal",
    });
  });

  it("filters hidden nodes by district chapter", () => {
    const nodes = buildHiddenDistrictNodes({
      completedLevelIds: [],
      scores: {},
      attempts: [],
      purchasedOfficeUpgradeIds: [],
    });

    expect(
      getHiddenNodesForChapter(nodes, "Performance Tycoon").map((node) => node.id),
    ).toEqual(["plan-observatory"]);
  });
});
