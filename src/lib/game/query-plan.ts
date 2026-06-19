export type QueryPlanStageKind =
  | "full-scan"
  | "indexed-scan"
  | "index-search"
  | "covering-search"
  | "temp-sort"
  | "compound"
  | "other";

export type QueryPlanImpact = "fast" | "watch" | "costly";

export interface QueryPlanStage {
  id: string;
  kind: QueryPlanStageKind;
  impact: QueryPlanImpact;
  label: string;
  detail: string;
  tableName?: string;
  indexName?: string;
  raw: string;
}

export interface QueryPlanSummary {
  stages: QueryPlanStage[];
  totalStages: number;
  indexedStages: number;
  fullScans: number;
  tempSorts: number;
  health: "optimized" | "mixed" | "needs-index";
  headline: string;
}

export function buildQueryPlanSummary(planLines: string[]): QueryPlanSummary {
  const stages = planLines.map(parseQueryPlanStage);
  const indexedStages = stages.filter(
    (stage) => stage.kind === "index-search" || stage.kind === "covering-search",
  ).length;
  const fullScans = stages.filter((stage) => stage.kind === "full-scan").length;
  const tempSorts = stages.filter((stage) => stage.kind === "temp-sort").length;
  const health = getPlanHealth({ indexedStages, fullScans, tempSorts, stages });

  return {
    stages,
    totalStages: stages.length,
    indexedStages,
    fullScans,
    tempSorts,
    health,
    headline: getPlanHeadline(health),
  };
}

function parseQueryPlanStage(raw: string, index: number): QueryPlanStage {
  const normalized = raw.trim();
  const upper = normalized.toUpperCase();
  const tableName = getMatch(normalized, /\b(?:SCAN|SEARCH)\s+([^\s]+)/i);
  const indexName = getMatch(
    normalized,
    /\bUSING\s+(?:COVERING\s+)?INDEX\s+([^\s(]+)/i,
  );

  if (upper.includes("USE TEMP B-TREE")) {
    return {
      id: `${index}:temp-sort`,
      kind: "temp-sort",
      impact: "watch",
      label: "Temporary Sort",
      detail: "SQLite needs a temp structure for ordering or grouping.",
      raw,
    };
  }

  if (upper.includes("COMPOUND") || upper.includes("UNION") || upper.includes("SUBQUERY")) {
    return {
      id: `${index}:compound`,
      kind: "compound",
      impact: "watch",
      label: "Compound Route",
      detail: "SQLite is coordinating a nested, union, or subquery branch.",
      tableName,
      indexName,
      raw,
    };
  }

  if (upper.startsWith("SEARCH") && upper.includes("USING COVERING INDEX")) {
    return {
      id: `${index}:covering-search`,
      kind: "covering-search",
      impact: "fast",
      label: "Covering Index Search",
      detail: "The answer can be reached directly through the index.",
      tableName,
      indexName,
      raw,
    };
  }

  if (upper.startsWith("SEARCH") && upper.includes("USING INDEX")) {
    return {
      id: `${index}:index-search`,
      kind: "index-search",
      impact: "fast",
      label: "Index Search",
      detail: "SQLite can use an index to narrow the route.",
      tableName,
      indexName,
      raw,
    };
  }

  if (upper.startsWith("SCAN") && upper.includes("USING INDEX")) {
    return {
      id: `${index}:indexed-scan`,
      kind: "indexed-scan",
      impact: "watch",
      label: "Indexed Scan",
      detail: "SQLite scans through an index, which may still touch many entries.",
      tableName,
      indexName,
      raw,
    };
  }

  if (upper.startsWith("SCAN")) {
    return {
      id: `${index}:full-scan`,
      kind: "full-scan",
      impact: "costly",
      label: "Full Table Scan",
      detail: "SQLite may inspect the table broadly instead of seeking a hot path.",
      tableName,
      raw,
    };
  }

  return {
    id: `${index}:other`,
    kind: "other",
    impact: "watch",
    label: "Planner Step",
    detail: "SQLite reported an additional planner operation.",
    tableName,
    indexName,
    raw,
  };
}

function getPlanHealth(input: {
  indexedStages: number;
  fullScans: number;
  tempSorts: number;
  stages: QueryPlanStage[];
}): QueryPlanSummary["health"] {
  if (input.stages.length === 0) {
    return "mixed";
  }
  if (input.fullScans > 0) {
    return "needs-index";
  }
  if (input.tempSorts > 0 || input.indexedStages === 0) {
    return "mixed";
  }
  return "optimized";
}

function getPlanHeadline(health: QueryPlanSummary["health"]) {
  const headlines: Record<QueryPlanSummary["health"], string> = {
    optimized: "Indexed route secured",
    mixed: "Planner route has tradeoffs",
    "needs-index": "Full scan detected",
  };
  return headlines[health];
}

function getMatch(value: string, pattern: RegExp) {
  return pattern.exec(value)?.[1];
}
