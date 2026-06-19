import { describe, expect, it } from "vitest";
import type { SideContract } from "./contracts";
import {
  getLocalWeekKey,
  getWeeklyIncident,
  isWeeklyIncidentComplete,
} from "./incidents";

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

describe("weekly incidents", () => {
  it("uses the local Monday as the weekly key", () => {
    expect(getLocalWeekKey(new Date(2026, 5, 15, 9))).toBe("2026-06-15");
    expect(getLocalWeekKey(new Date(2026, 5, 19, 18))).toBe("2026-06-15");
    expect(getLocalWeekKey(new Date(2026, 5, 21, 18))).toBe("2026-06-15");
    expect(getLocalWeekKey(new Date(2026, 5, 22, 8))).toBe("2026-06-22");
  });

  it("selects one stable incident for every day in the week", () => {
    const monday = getWeeklyIncident(new Date(2026, 5, 15, 9), contracts);
    const friday = getWeeklyIncident(new Date(2026, 5, 19, 18), contracts);

    expect(monday).toEqual(friday);
    expect(monday.incidentCode).toMatch(/^INC-20260615-\d{3}$/);
    expect(monday.title).toContain(monday.contract.title);
  });

  it("detects completion only for the matching weekly contract", () => {
    const incident = getWeeklyIncident(new Date(2026, 5, 19), contracts);

    expect(
      isWeeklyIncidentComplete({
        incident,
        attempts: [
          {
            contractId: incident.contract.id,
            passed: true,
            createdAt: "2026-06-12T12:00:00.000Z",
          },
        ],
      }),
    ).toBe(false);
    expect(
      isWeeklyIncidentComplete({
        incident,
        attempts: [
          {
            contractId: incident.contract.id,
            passed: false,
            createdAt: "2026-06-19T12:00:00.000Z",
          },
        ],
      }),
    ).toBe(false);
    expect(
      isWeeklyIncidentComplete({
        incident,
        attempts: [
          {
            contractId: incident.contract.id,
            passed: true,
            createdAt: "2026-06-19T12:00:00.000Z",
          },
        ],
      }),
    ).toBe(true);
  });
});
