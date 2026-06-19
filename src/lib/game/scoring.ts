import type {
  GradeResult,
  IndexRequirement,
  IndexTask,
  SqlExpectation,
  SqlRunResult,
  SqlTask,
  TaskKind,
} from "./types";

export function normalizeCell(value: unknown): string | number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : Number(value.toFixed(4));
  }
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  return String(value);
}

export function normalizeRows(rows: Array<Record<string, unknown>>, columns: string[]) {
  return rows.map((row) =>
    Object.fromEntries(columns.map((column) => [column, normalizeCell(row[column])])),
  );
}

export function compareSqlResult(result: SqlRunResult, expectation: SqlExpectation) {
  const details: string[] = [];
  const resultColumns = result.columns.map((column) => column.toLowerCase());
  const expectedColumns = expectation.columns.map((column) => column.toLowerCase());

  if (JSON.stringify(resultColumns) !== JSON.stringify(expectedColumns)) {
    details.push(
      `Expected columns ${expectation.columns.join(", ")} but got ${result.columns.join(", ") || "none"}.`,
    );
  }

  const normalizedActual = normalizeRows(result.rows, expectation.columns);
  const normalizedExpected = normalizeRows(expectation.rows, expectation.columns);

  const actualComparable = expectation.ordered
    ? normalizedActual
    : [...normalizedActual].sort(stableRowSort);
  const expectedComparable = expectation.ordered
    ? normalizedExpected
    : [...normalizedExpected].sort(stableRowSort);

  if (JSON.stringify(actualComparable) !== JSON.stringify(expectedComparable)) {
    details.push(
      `Expected ${normalizedExpected.length} row(s) matching the mission target, got ${normalizedActual.length}.`,
    );
  }

  return {
    passed: details.length === 0,
    details,
  };
}

export function gradeSqlTask(
  result: SqlRunResult,
  task: SqlTask,
  options: { hintsUsed: number; elapsedMs: number },
): GradeResult {
  if (result.error) {
    return failedGrade(task.kind, `SQLite reported: ${result.error}`);
  }

  const comparison = compareSqlResult(result, task.expectation);
  return buildGrade({
    kind: task.kind,
    passed: comparison.passed,
    feedback: comparison.passed ? task.successText : task.failureFeedback,
    details: comparison.passed ? ["Result set matched the expected answer."] : comparison.details,
    hintsUsed: options.hintsUsed,
    elapsedMs: options.elapsedMs,
    storagePenalty: 0,
  });
}

export function gradeIndexTask(
  result: SqlRunResult,
  task: IndexTask,
  options: { hintsUsed: number; elapsedMs: number },
): GradeResult {
  if (result.error) {
    return failedGrade(task.kind, `SQLite reported: ${result.error}`);
  }

  const details: string[] = [];
  const comparison = compareSqlResult(result, task.expectation);
  details.push(...comparison.details);
  details.push(...gradeIndexRequirement(result, task.indexRequirement));

  const passed = details.length === 0;
  const storagePenalty = Math.max(
    0,
    result.indexes.length - (task.indexRequirement.maxCreatedIndexes ?? result.indexes.length),
  );

  return buildGrade({
    kind: task.kind,
    passed,
    feedback: passed ? task.successText : task.failureFeedback,
    details: passed
      ? [
          "Result set matched and SQLite can use the intended access path.",
          ...result.plan.map((line) => `Plan: ${line}`),
        ]
      : details,
    hintsUsed: options.hintsUsed,
    elapsedMs: options.elapsedMs,
    storagePenalty,
  });
}

export function gradeIndexRequirement(result: SqlRunResult, requirement: IndexRequirement) {
  const details: string[] = [];

  for (const required of requirement.requiredIndexes) {
    const found = result.indexes.some((index) => {
      const sql = index.sql?.toLowerCase() ?? "";
      const tableMatches = index.table.toLowerCase() === required.table.toLowerCase();
      const columnPattern = required.columns
        .map((column) => column.toLowerCase())
        .join("\\s*,\\s*");
      const columnsMatch = new RegExp(`\\(${columnPattern}\\)`).test(sql);
      const uniqueMatches = !required.unique || sql.includes("create unique index");
      return tableMatches && columnsMatch && uniqueMatches;
    });

    if (!found) {
      details.push(
        `Create ${required.unique ? "a unique " : "an "}index on ${required.table}(${required.columns.join(", ")}).`,
      );
    }
  }

  if (requirement.maxCreatedIndexes !== undefined && result.indexes.length > requirement.maxCreatedIndexes) {
    details.push(
      `You created ${result.indexes.length} index(es); keep it to ${requirement.maxCreatedIndexes} to control write cost.`,
    );
  }

  for (const fragment of requirement.expectedPlanFragments ?? []) {
    const found = result.plan.some((line) =>
      line.toLowerCase().includes(fragment.toLowerCase()),
    );
    if (!found) {
      details.push(`Expected query plan to include "${fragment}".`);
    }
  }

  return details;
}

function buildGrade(input: {
  kind: TaskKind;
  passed: boolean;
  feedback: string;
  details: string[];
  hintsUsed: number;
  elapsedMs: number;
  storagePenalty: number;
}): GradeResult {
  const timePenalty = Math.min(12, Math.floor(input.elapsedMs / 20_000));
  const hintPenalty = input.hintsUsed * 6;
  const kindBonus = input.kind === "index" ? 4 : input.kind === "schema" ? 2 : 0;
  const base = input.passed ? 100 : 42;
  const score = Math.max(0, Math.min(100, base + kindBonus - hintPenalty - timePenalty - input.storagePenalty * 8));

  return {
    passed: input.passed,
    score,
    trust: input.passed ? Math.max(70, 96 - hintPenalty) : 48,
    latency: input.kind === "index" && input.passed ? 94 : input.passed ? 86 : 52,
    storageCost: Math.max(20, 50 + input.storagePenalty * 18 + (input.kind === "index" ? 8 : 0)),
    budget: input.passed ? Math.max(50, 92 - input.storagePenalty * 10) : 58,
    feedback: input.feedback,
    details: input.details,
  };
}

function failedGrade(kind: TaskKind, message: string): GradeResult {
  return {
    passed: false,
    score: 0,
    trust: 35,
    latency: kind === "index" ? 40 : 55,
    storageCost: 50,
    budget: 50,
    feedback: message,
    details: [message],
  };
}

function stableRowSort(a: Record<string, unknown>, b: Record<string, unknown>) {
  return JSON.stringify(a).localeCompare(JSON.stringify(b));
}
