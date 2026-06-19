import initSqlJs, { type Database, type QueryExecResult, type SqlJsStatic } from "sql.js";
import type { SqlRunResult } from "./types";

let sqlJsPromise: Promise<SqlJsStatic> | undefined;

export async function getSqlJs(locateFile?: (file: string) => string) {
  sqlJsPromise ??= initSqlJs(locateFile ? { locateFile } : undefined);
  return sqlJsPromise;
}

export async function runSqlAttempt(input: {
  seedSql: string;
  userSql: string;
  locateFile?: (file: string) => string;
}): Promise<SqlRunResult> {
  const SQL = await getSqlJs(input.locateFile);
  const db = new SQL.Database();

  try {
    db.run(input.seedSql);
    const statements = sanitizeStatements(input.userSql);
    const lastSelect = findLastSelect(statements);
    const execResults = runStatements(db, statements);
    const result = toRunResult(execResults.at(-1));
    result.indexes = readIndexes(db);

    if (lastSelect) {
      result.plan = readQueryPlan(db, lastSelect);
    }

    return result;
  } catch (error) {
    return {
      columns: [],
      rows: [],
      plan: [],
      indexes: readIndexesSafely(db),
      error: error instanceof Error ? error.message : "Unknown SQL error.",
    };
  } finally {
    db.close();
  }
}

function runStatements(db: Database, statements: string[]) {
  const results: QueryExecResult[] = [];
  for (const statement of statements) {
    const result = db.exec(statement);
    if (result.length > 0) {
      results.push(result[result.length - 1]);
    }
  }
  return results;
}

function toRunResult(result: QueryExecResult | undefined): SqlRunResult {
  if (!result) {
    return {
      columns: [],
      rows: [],
      plan: [],
      indexes: [],
    };
  }

  return {
    columns: result.columns,
    rows: result.values.map((values) =>
      Object.fromEntries(result.columns.map((column, index) => [column, normalizeSqlValue(values[index])])),
    ),
    plan: [],
    indexes: [],
  };
}

function readIndexes(db: Database) {
  const result = db.exec(
    "SELECT name, tbl_name, sql FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_autoindex%' ORDER BY name;",
  )[0];
  if (!result) {
    return [];
  }
  return result.values.map((row) => ({
    name: String(row[0]),
    table: String(row[1]),
    sql: row[2] === null ? null : String(row[2]),
  }));
}

function readIndexesSafely(db: Database) {
  try {
    return readIndexes(db);
  } catch {
    return [];
  }
}

function readQueryPlan(db: Database, selectStatement: string) {
  try {
    const plan = db.exec(`EXPLAIN QUERY PLAN ${selectStatement}`)[0];
    if (!plan) {
      return [];
    }
    return plan.values.map((row) => String(row.at(-1)));
  } catch {
    return [];
  }
}

export function sanitizeStatements(sql: string) {
  return sql
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean)
    .filter((statement) => !/^--/.test(statement));
}

export function findLastSelect(statements: string[]) {
  return [...statements].reverse().find((statement) => /^select\b/i.test(statement));
}

function normalizeSqlValue(value: unknown) {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : Number(value.toFixed(4));
  }
  return String(value);
}
