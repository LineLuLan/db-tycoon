import { describe, expect, it } from "vitest";
import {
  buildRewardBadges,
  buildScoreBreakdown,
  calculateMissionRewards,
  getGradeTier,
} from "./progression";
import type { GradeResult } from "./types";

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
    expect(replayImprovement.credits).toBe(115);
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
});
