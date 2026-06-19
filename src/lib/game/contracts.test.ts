import { describe, expect, it } from "vitest";
import {
  describeSideContractConstraints,
  evaluateSideContract,
  getSideContractById,
  getSideContractsForLevel,
  isSideContractUnlocked,
  sideContracts,
} from "./contracts";
import type { GradeResult } from "./types";

const goldGrade: GradeResult = {
  passed: true,
  score: 94,
  trust: 96,
  latency: 86,
  storageCost: 50,
  budget: 92,
  feedback: "Accepted.",
  details: ["Result set matched."],
};

describe("side contracts", () => {
  it("finds contracts by id and base level", () => {
    expect(getSideContractById("catalog-window-sprint")?.baseLevelId).toBe("level-001");
    expect(getSideContractsForLevel("level-001").map((contract) => contract.id)).toEqual([
      "catalog-window-sprint",
    ]);
  });

  it("adds original replay contracts across core skill lanes", () => {
    expect(new Set(sideContracts.map((contract) => contract.id)).size).toBe(
      sideContracts.length,
    );
    expect(getSideContractsForLevel("level-011").map((contract) => contract.id)).toEqual(
      ["revenue-drilldown-reconcile"],
    );
    expect(getSideContractsForLevel("level-018").map((contract) => contract.id)).toEqual([
      "launch-war-room",
    ]);
    expect(
      sideContracts.every((contract) =>
        contract.sourceInspiration.startsWith("Inspired by"),
      ),
    ).toBe(true);
  });

  it("unlocks after the base level is complete", () => {
    const contract = getSideContractById("catalog-window-sprint");

    expect(contract).toBeDefined();
    expect(isSideContractUnlocked(contract!, [])).toBe(false);
    expect(isSideContractUnlocked(contract!, ["level-001"])).toBe(true);
  });

  it("describes side contract constraints", () => {
    const contract = getSideContractById("catalog-window-sprint");

    expect(contract).toBeDefined();
    expect(describeSideContractConstraints(contract!)).toBe(
      "0 hint max · 90+ score · gold tier",
    );
  });

  it("passes a run that satisfies every constraint", () => {
    const contract = getSideContractById("catalog-window-sprint");

    expect(contract).toBeDefined();
    const result = evaluateSideContract(
      goldGrade,
      { hintsUsed: 0, elapsedMs: 30_000 },
      contract!,
    );

    expect(result.passed).toBe(true);
    expect(result.feedback).toBe("Window Display Sprint mastered.");
    expect(result.details).toContain(
      "Side contract cleared: 0 hint max · 90+ score · gold tier.",
    );
  });

  it("fails a run that misses hint or score constraints", () => {
    const contract = getSideContractById("catalog-window-sprint");

    expect(contract).toBeDefined();
    const result = evaluateSideContract(
      {
        ...goldGrade,
        score: 84,
      },
      { hintsUsed: 1, elapsedMs: 30_000 },
      contract!,
    );

    expect(result.passed).toBe(false);
    expect(result.feedback).toBe("Window Display Sprint contract constraints missed.");
    expect(result.details).toContain("Contract allows 0 hint(s), but this run used 1.");
    expect(result.details).toContain(
      "Contract requires 90+ score, but this run scored 84.",
    );
    expect(result.details).toContain(
      "Contract requires gold tier or better, but this run earned silver.",
    );
  });
});
