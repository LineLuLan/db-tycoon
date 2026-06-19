import { describe, expect, it } from "vitest";
import { sideContracts } from "./contracts";
import { buildGeneratedChallengeVariants } from "./variants";

const testDate = new Date(2026, 5, 19, 12, 0);

describe("generated challenge variants", () => {
  it("generates stable unique variants for the same local date and progress", () => {
    const first = buildGeneratedChallengeVariants({
      date: testDate,
      completedLevelIds: ["level-001", "level-002"],
      scores: {
        "level-001": 94,
        "level-002": 88,
      },
      attempts: [],
      count: 3,
    });
    const second = buildGeneratedChallengeVariants({
      date: testDate,
      completedLevelIds: ["level-001", "level-002"],
      scores: {
        "level-001": 94,
        "level-002": 88,
      },
      attempts: [],
      count: 3,
    });

    expect(first).toEqual(second);
    expect(new Set(first.map((variant) => variant.id)).size).toBe(first.length);
    expect(first.every((variant) => variant.dateKey === "2026-06-19")).toBe(true);
  });

  it("marks playable, locked, and secured variants with correct routes", () => {
    const variants = buildGeneratedChallengeVariants({
      date: testDate,
      completedLevelIds: ["level-001"],
      scores: {
        "level-001": 96,
      },
      attempts: [
        {
          contractId: "catalog-window-sprint",
          passed: true,
        },
      ],
      contracts: sideContracts.filter((contract) =>
        ["catalog-window-sprint", "restock-queue-optimizer"].includes(contract.id),
      ),
      count: 2,
    });

    expect(
      variants.find((variant) => variant.contractId === "catalog-window-sprint"),
    ).toMatchObject({
      status: "secured",
      ctaHref: "/play/level-001?contract=catalog-window-sprint",
      ctaLabel: "Replay Variant",
    });
    expect(
      variants.find((variant) => variant.contractId === "restock-queue-optimizer"),
    ).toMatchObject({
      status: "locked",
      ctaHref: "/play/level-002",
      ctaLabel: "Open Base Mission",
    });
  });

  it("keeps generated copy original and tied to public-practice inspiration", () => {
    const variants = buildGeneratedChallengeVariants({
      date: testDate,
      completedLevelIds: ["level-001"],
      contracts: sideContracts.slice(0, 1),
    });

    expect(variants[0].sourceInspiration).toContain("Inspired by");
    expect(variants[0].sourceInspiration).toContain("public");
    expect(variants[0].brief).toContain("generated");
    expect(variants[0].constraintsText).toContain("0 hint max");
    expect(variants[0].constraintsText).toContain("90+ score");
    expect(variants[0].constraintsText).toContain("gold tier");
  });
});
