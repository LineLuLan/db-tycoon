import { describe, expect, it } from "vitest";
import { compareSqlResult, gradeIndexRequirement } from "./scoring";
import type { SqlRunResult } from "./types";

describe("SQL and index grading", () => {
  it("compares unordered rows deterministically", () => {
    const result: SqlRunResult = {
      columns: ["name", "stock"],
      rows: [
        { name: "Backup Drive", stock: 14 },
        { name: "Packet Router", stock: 8 },
      ],
      plan: [],
      indexes: [],
    };

    expect(
      compareSqlResult(result, {
        columns: ["name", "stock"],
        rows: [
          { name: "Packet Router", stock: 8 },
          { name: "Backup Drive", stock: 14 },
        ],
      }).passed,
    ).toBe(true);
  });

  it("requires expected composite index shape", () => {
    const result: SqlRunResult = {
      columns: [],
      rows: [],
      plan: ["SEARCH tickets USING INDEX idx_tickets_account_status"],
      indexes: [
        {
          name: "idx_tickets_account_status",
          table: "tickets",
          sql: "CREATE INDEX idx_tickets_account_status ON tickets(account_id, status)",
        },
      ],
    };

    expect(
      gradeIndexRequirement(result, {
        requiredIndexes: [{ table: "tickets", columns: ["account_id", "status"] }],
        maxCreatedIndexes: 1,
        expectedPlanFragments: ["USING INDEX"],
      }),
    ).toEqual([]);
  });
});
