import { describe, expect, it } from "vitest";
import { chapters, getRecommendedLevel, getUnlockedLevelIds, levels } from "./levels";

describe("level registry", () => {
  it("ships the full MVP arc", () => {
    expect(levels).toHaveLength(18);
    expect(new Set(levels.map((level) => level.id)).size).toBe(18);
    expect(levels.map((level) => level.order)).toEqual(Array.from({ length: 18 }, (_, index) => index + 1));
  });

  it("covers all planned chapters", () => {
    expect(new Set(levels.map((level) => level.chapter))).toEqual(new Set(chapters));
  });

  it("unlocks levels sequentially", () => {
    expect(getUnlockedLevelIds([])).toEqual(["level-001"]);
    expect(getUnlockedLevelIds(["level-001"])).toContain("level-002");
    expect(getRecommendedLevel(["level-001"]).id).toBe("level-002");
  });

  it("keeps every task playable with starter content", () => {
    for (const level of levels) {
      expect(level.title).toBeTruthy();
      expect(level.seedSql.trim()).toBeTruthy();
      expect(level.starterSql.trim()).toBeTruthy();
      expect(level.tasks.length).toBeGreaterThan(0);
      expect(level.hints.length).toBeGreaterThan(0);
    }
  });
});
