import { describe, expect, it } from "vitest";
import {
  buildRewardBadges,
  buildScoreBreakdown,
  calculateMissionRewards,
  applyProgressionLedgerEntry,
  createProgressionLedgerEntry,
  getGradeTier,
} from "./progression";
import type { GradeResult, PlayerProgression } from "./types";

const passingGrade: GradeResult = {
  passed: true,
  score: 94,
  trust: 96,
  latency: 94,
  storageCost: 42,
  budget: 90,
  feedback: "Accepted.",
  details: ["Result set matched."],
};

describe("game progression helpers", () => {
  it("maps passed scores to explainable grade tiers", () => {
    expect(getGradeTier(0, false)).toBe("retry");
    expect(getGradeTier(72, true)).toBe("bronze");
    expect(getGradeTier(84, true)).toBe("silver");
    expect(getGradeTier(94, true)).toBe("gold");
    expect(getGradeTier(100, true)).toBe("platinum");
  });

  it("builds a deterministic score breakdown from grade metrics", () => {
    const breakdown = buildScoreBreakdown(passingGrade, {
      hintsUsed: 1,
      elapsedMs: 45_000,
    });

    expect(breakdown.map((item) => item.key)).toEqual([
      "correctness",
      "trust",
      "latency",
      "storage",
      "focus",
    ]);
    expect(breakdown.find((item) => item.key === "correctness")?.value).toBe(100);
    expect(breakdown.find((item) => item.key === "focus")?.value).toBe(82);
  });

  it("does not grant rewards for failed attempts", () => {
    const rewards = calculateMissionRewards(
      {
        ...passingGrade,
        passed: false,
        score: 42,
      },
      {
        hintsUsed: 2,
        elapsedMs: 120_000,
        isFirstCompletion: false,
        previousBestScore: 80,
      },
    );

    expect(rewards).toEqual({
      credits: 0,
      reputation: 0,
      insightShards: 0,
      badges: [],
    });
  });

  it("adds first-clear rewards and replay improvement rewards separately", () => {
    const firstClear = calculateMissionRewards(passingGrade, {
      hintsUsed: 0,
      elapsedMs: 80_000,
      isFirstCompletion: true,
      previousBestScore: undefined,
    });
    const replayImprovement = calculateMissionRewards(passingGrade, {
      hintsUsed: 0,
      elapsedMs: 80_000,
      isFirstCompletion: false,
      previousBestScore: 89,
    });

    expect(firstClear.credits).toBe(145);
    expect(firstClear.reputation).toBe(62);
    expect(firstClear.badges.map((badge) => badge.id)).toContain("first-clear");
    expect(replayImprovement.credits).toBe(20);
    expect(replayImprovement.reputation).toBe(10);
    expect(replayImprovement.badges.map((badge) => badge.id)).not.toContain(
      "first-clear",
    );
  });

  it("builds no-hint and rapid-dispatch badges for strong runs", () => {
    expect(
      buildRewardBadges(passingGrade, {
        hintsUsed: 0,
        elapsedMs: 75_000,
        isFirstCompletion: false,
      }).map((badge) => badge.id),
    ).toEqual(["gold-operator", "no-hint", "rapid-dispatch"]);
  });

  it("creates idempotent progression ledger events", () => {
    const progression: PlayerProgression = {
      credits: 0,
      reputation: 0,
      insightShards: 0,
      earnedBadges: {},
      rewardLedger: [],
    };
    const event = createProgressionLedgerEntry({
      levelId: "level-001",
      attemptId: "attempt-001",
      grade: passingGrade,
      context: {
        hintsUsed: 0,
        elapsedMs: 80_000,
        isFirstCompletion: true,
        previousBestScore: undefined,
      },
      createdAt: "2026-06-19T08:00:00.000Z",
    });

    const firstApply = applyProgressionLedgerEntry(progression, event);
    const secondApply = applyProgressionLedgerEntry(firstApply, event);

    expect(event?.id).toBe("first-clear:level-001");
    expect(firstApply.credits).toBe(145);
    expect(firstApply.reputation).toBe(62);
    expect(firstApply.insightShards).toBe(2);
    expect(Object.keys(firstApply.earnedBadges)).toContain("level-001:first-clear");
    expect(secondApply).toEqual(firstApply);
  });

  it("records badge-only replay events without duplicate currency", () => {
    const event = createProgressionLedgerEntry({
      levelId: "level-001",
      attemptId: "attempt-002",
      grade: passingGrade,
      context: {
        hintsUsed: 0,
        elapsedMs: 80_000,
        isFirstCompletion: false,
        previousBestScore: 94,
      },
      createdAt: "2026-06-19T08:05:00.000Z",
    });

    expect(event?.id).toBe("badge-unlock:level-001:gold-operator+no-hint+rapid-dispatch");
    expect(event?.credits).toBe(0);
    expect(event?.reputation).toBe(0);
    expect(event?.badges.map((badge) => badge.id)).toContain("level-001:no-hint");
  });

  it("skips ledger events when a replay has no reward and no badge", () => {
    expect(
      createProgressionLedgerEntry({
        levelId: "level-001",
        attemptId: "attempt-002",
        grade: {
          ...passingGrade,
          score: 82,
        },
        context: {
          hintsUsed: 1,
          elapsedMs: 100_000,
          isFirstCompletion: false,
          previousBestScore: 94,
        },
        createdAt: "2026-06-19T08:05:00.000Z",
      }),
    ).toBeUndefined();
  });
});
