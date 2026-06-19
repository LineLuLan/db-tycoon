import { describe, expect, it } from "vitest";
import { buildMasteryTracks } from "./mastery";

describe("mastery tracks", () => {
  it("opens the first query track while later tracks stay locked", () => {
    const tracks = buildMasteryTracks({
      completedLevelIds: [],
      scores: {},
      attempts: [],
    });

    expect(tracks.find((track) => track.id === "query-fundamentals")).toMatchObject({
      status: "learning",
      completedLevels: 0,
      unlockedLevels: 1,
      nextLevel: { id: "level-001", title: "Catalog Scout" },
    });
    expect(tracks.find((track) => track.id === "schema-craft")?.status).toBe(
      "locked",
    );
  });

  it("summarizes score quality and no-hint clears per track", () => {
    const tracks = buildMasteryTracks({
      completedLevelIds: ["level-001", "level-002", "level-003", "level-013"],
      scores: {
        "level-001": 98,
        "level-002": 91,
        "level-003": 82,
        "level-013": 96,
      },
      attempts: [
        {
          levelId: "level-001",
          passed: true,
          score: 98,
          hintsUsed: 0,
          elapsedMs: 60_000,
        },
        {
          levelId: "level-002",
          passed: true,
          score: 91,
          hintsUsed: 0,
          elapsedMs: 75_000,
        },
        {
          levelId: "level-003",
          passed: true,
          score: 82,
          hintsUsed: 1,
          elapsedMs: 120_000,
        },
      ],
    });

    const queryTrack = tracks.find((track) => track.id === "query-fundamentals");
    expect(queryTrack).toMatchObject({
      status: "proficient",
      completedLevels: 4,
      percentComplete: 100,
      qualityPercent: 75,
      goldOrBetter: 3,
      platinum: 1,
      noHintClears: 2,
      bestScore: 98,
      averageScore: 92,
      nextLevel: { id: "level-003", title: "Category Pulse" },
    });
    expect(queryTrack?.nextAction).toBe("Next target: Category Pulse.");
  });

  it("marks a track mastered when every level is complete with gold or better", () => {
    const tracks = buildMasteryTracks({
      completedLevelIds: [
        "level-014",
        "level-015",
        "level-016",
        "level-017",
        "level-018",
      ],
      scores: {
        "level-014": 90,
        "level-015": 92,
        "level-016": 98,
        "level-017": 94,
        "level-018": 99,
      },
      attempts: [],
    });

    expect(tracks.find((track) => track.id === "index-tuning")).toMatchObject({
      status: "mastered",
      percentComplete: 100,
      qualityPercent: 100,
      platinum: 2,
      nextLevel: undefined,
      nextAction: "All gold routes secured.",
    });
  });
});
