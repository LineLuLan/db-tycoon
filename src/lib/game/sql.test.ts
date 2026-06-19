import { describe, expect, it } from "vitest";
import { levels } from "./levels";
import { gradeIndexTask, gradeSqlTask } from "./scoring";
import { runSqlAttempt } from "./sql";

const locateFile = () => "node_modules/sql.js/dist/sql-wasm.wasm";

describe("sql.js runner", () => {
  it("runs starter SQL for the first level", async () => {
    const level = levels[0];
    const task = level.tasks[0];
    if (task.kind !== "sql") {
      throw new Error("Expected sql task");
    }
    const result = await runSqlAttempt({
      seedSql: level.seedSql,
      userSql: level.starterSql,
      locateFile,
    });
    const grade = gradeSqlTask(result, task, { hintsUsed: 0, elapsedMs: 100 });
    expect(result.error).toBeUndefined();
    expect(grade.passed).toBe(true);
  });

  it("grades an index mission with query-plan evidence", async () => {
    const level = levels.find((candidate) => candidate.id === "level-014");
    if (!level) {
      throw new Error("Missing level-014");
    }
    const task = level.tasks[0];
    if (task.kind !== "index") {
      throw new Error("Expected index task");
    }
    const result = await runSqlAttempt({
      seedSql: level.seedSql,
      userSql: level.starterSql,
      locateFile,
    });
    const grade = gradeIndexTask(result, task, { hintsUsed: 0, elapsedMs: 100 });
    expect(result.plan.join(" ")).toContain("USING INDEX");
    expect(grade.passed).toBe(true);
  });
});
