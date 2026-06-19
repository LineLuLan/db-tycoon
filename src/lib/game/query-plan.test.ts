import { describe, expect, it } from "vitest";
import { buildQueryPlanSummary } from "./query-plan";

describe("query plan visualization helpers", () => {
  it("classifies direct index searches as optimized", () => {
    const summary = buildQueryPlanSummary([
      "SEARCH customers USING INDEX idx_customers_email (email=?)",
    ]);

    expect(summary).toMatchObject({
      health: "optimized",
      headline: "Indexed route secured",
      totalStages: 1,
      indexedStages: 1,
      fullScans: 0,
      tempSorts: 0,
    });
    expect(summary.stages[0]).toMatchObject({
      kind: "index-search",
      impact: "fast",
      tableName: "customers",
      indexName: "idx_customers_email",
    });
  });

  it("surfaces full scans and temp sorts as costly planner signals", () => {
    const summary = buildQueryPlanSummary([
      "SCAN products",
      "USE TEMP B-TREE FOR ORDER BY",
    ]);

    expect(summary.health).toBe("needs-index");
    expect(summary.fullScans).toBe(1);
    expect(summary.tempSorts).toBe(1);
    expect(summary.stages.map((stage) => stage.kind)).toEqual([
      "full-scan",
      "temp-sort",
    ]);
  });

  it("detects covering index searches and indexed scans separately", () => {
    const summary = buildQueryPlanSummary([
      "SEARCH subscriptions USING COVERING INDEX idx_subscriptions_status_plan (status=?)",
      "SCAN tickets USING INDEX idx_tickets_account_status",
    ]);

    expect(summary.health).toBe("optimized");
    expect(summary.indexedStages).toBe(1);
    expect(summary.stages.map((stage) => stage.kind)).toEqual([
      "covering-search",
      "indexed-scan",
    ]);
    expect(summary.stages[0].indexName).toBe("idx_subscriptions_status_plan");
  });
});
