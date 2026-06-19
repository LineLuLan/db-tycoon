import { describe, expect, it } from "vitest";
import { generateDDL, gradeSchemaTask } from "./schema";
import type { SchemaModel, SchemaTask } from "./types";

const commerceSchema: SchemaModel = {
  tables: [
    {
      id: "customers",
      name: "customers",
      columns: [
        { id: "c-id", name: "id", type: "INTEGER", isPrimaryKey: true },
        { id: "c-name", name: "name", type: "TEXT" },
      ],
    },
    {
      id: "orders",
      name: "orders",
      columns: [
        { id: "o-id", name: "id", type: "INTEGER", isPrimaryKey: true },
        {
          id: "o-customer-id",
          name: "customer_id",
          type: "INTEGER",
          references: { table: "customers", column: "id" },
        },
      ],
    },
  ],
};

const task: SchemaTask = {
  id: "schema-test",
  kind: "schema",
  prompt: "Create customers and orders.",
  successText: "Schema passed.",
  failureFeedback: "Schema needs work.",
  schemaRequirement: {
    requiredTables: ["customers", "orders"],
    requiredColumns: [
      { table: "customers", column: "id", type: "INTEGER" },
      { table: "orders", column: "customer_id", type: "INTEGER" },
    ],
    requiredPrimaryKeys: [{ table: "customers", column: "id" }],
    requiredForeignKeys: [
      {
        table: "orders",
        column: "customer_id",
        references: { table: "customers", column: "id" },
      },
    ],
  },
};

describe("schema grading", () => {
  it("passes semantic schema requirements", () => {
    const grade = gradeSchemaTask(commerceSchema, task);
    expect(grade.passed).toBe(true);
    expect(grade.score).toBe(100);
  });

  it("reports missing foreign keys", () => {
    const broken: SchemaModel = {
      tables: [
        commerceSchema.tables[0],
        {
          ...commerceSchema.tables[1],
          columns: commerceSchema.tables[1].columns.map((column) => ({
            ...column,
            references: undefined,
          })),
        },
      ],
    };
    const grade = gradeSchemaTask(broken, task);
    expect(grade.passed).toBe(false);
    expect(grade.details.join(" ")).toContain("orders.customer_id");
  });

  it("generates SQLite DDL", () => {
    expect(generateDDL(commerceSchema)).toContain('CREATE TABLE "customers"');
    expect(generateDDL(commerceSchema)).toContain('REFERENCES "customers"("id")');
  });
});
