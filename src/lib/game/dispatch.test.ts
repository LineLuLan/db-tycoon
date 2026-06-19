import { describe, expect, it } from "vitest";
import { getDailyDispatch, getLocalDateKey, isDailyDispatchComplete } from "./dispatch";
import type { SideContract } from "./contracts";

const contracts: SideContract[] = [
  {
    id: "contract-a",
    baseLevelId: "level-001",
    chapter: "Data Apprentice",
    title: "Contract A",
    brief: "A",
    sourceInspiration: "Original practice archetype.",
    constraints: { maxHints: 0 },
  },
  {
    id: "contract-b",
    baseLevelId: "level-002",
    chapter: "Data Apprentice",
    title: "Contract B",
    brief: "B",
    sourceInspiration: "Original practice archetype.",
    constraints: { minScore: 90 },
  },
];

describe("daily dispatch", () => {
  it("formats local date keys", () => {
    expect(getLocalDateKey(new Date(2026, 5, 19, 18, 30))).toBe("2026-06-19");
  });

  it("selects the same side contract for the same local date", () => {
    const morning = getDailyDispatch(new Date(2026, 5, 19, 8), contracts);
    const evening = getDailyDispatch(new Date(2026, 5, 19, 21), contracts);

    expect(morning).toEqual(evening);
  });

  it("rotates across available side contracts", () => {
    const first = getDailyDispatch(new Date(2026, 5, 19), contracts);
    const next = getDailyDispatch(new Date(2026, 5, 20), contracts);

    expect(first.contract.id).not.toBe(next.contract.id);
  });

  it("detects dispatch completion only for today's matching contract", () => {
    const dispatch = getDailyDispatch(new Date(2026, 5, 19), contracts);

    expect(
      isDailyDispatchComplete({
        dispatch,
        attempts: [
          {
            contractId: dispatch.contract.id,
            passed: true,
            createdAt: "2026-06-18T12:00:00.000Z",
          },
        ],
      }),
    ).toBe(false);
    expect(
      isDailyDispatchComplete({
        dispatch,
        attempts: [
          {
            contractId: dispatch.contract.id,
            passed: true,
            createdAt: "2026-06-19T12:00:00.000Z",
          },
        ],
      }),
    ).toBe(true);
  });
});
