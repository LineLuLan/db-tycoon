import type {
  GradeResult,
  SchemaColumn,
  SchemaModel,
  SchemaRequirement,
  SchemaTask,
  SchemaTable,
} from "./types";

export const emptySchema: SchemaModel = {
  tables: [],
};

export function cloneSchema(schema: SchemaModel): SchemaModel {
  return {
    tables: schema.tables.map((table) => ({
      ...table,
      columns: table.columns.map((column) => ({
        ...column,
        references: column.references ? { ...column.references } : undefined,
      })),
    })),
  };
}

export function normalizeName(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

export function findTable(schema: SchemaModel, name: string) {
  const normalized = normalizeName(name);
  return schema.tables.find((table) => normalizeName(table.name) === normalized);
}

export function findColumn(table: SchemaTable | undefined, name: string) {
  if (!table) {
    return undefined;
  }
  const normalized = normalizeName(name);
  return table.columns.find((column) => normalizeName(column.name) === normalized);
}

export function generateColumnSql(column: SchemaColumn) {
  const parts = [`"${normalizeName(column.name)}"`, column.type];

  if (column.isPrimaryKey) {
    parts.push("PRIMARY KEY");
  }
  if (column.isUnique && !column.isPrimaryKey) {
    parts.push("UNIQUE");
  }
  if (!column.nullable && !column.isPrimaryKey) {
    parts.push("NOT NULL");
  }
  if (column.references) {
    parts.push(
      `REFERENCES "${normalizeName(column.references.table)}"("${normalizeName(
        column.references.column,
      )}")`,
    );
  }

  return parts.join(" ");
}

export function generateCreateTableSql(table: SchemaTable) {
  const columns = table.columns.map((column) => `  ${generateColumnSql(column)}`);
  return `CREATE TABLE "${normalizeName(table.name)}" (\n${columns.join(",\n")}\n);`;
}

export function generateDDL(schema: SchemaModel) {
  return schema.tables.map(generateCreateTableSql).join("\n\n");
}

export function gradeSchemaRequirement(
  schema: SchemaModel,
  requirement: SchemaRequirement,
): { passed: boolean; details: string[] } {
  const details: string[] = [];

  for (const tableName of requirement.requiredTables ?? []) {
    if (!findTable(schema, tableName)) {
      details.push(`Missing table "${tableName}".`);
    }
  }

  for (const expected of requirement.requiredColumns ?? []) {
    const table = findTable(schema, expected.table);
    const column = findColumn(table, expected.column);
    if (!column) {
      details.push(`Missing column "${expected.table}.${expected.column}".`);
      continue;
    }
    if (expected.type && column.type !== expected.type) {
      details.push(
        `Column "${expected.table}.${expected.column}" should use ${expected.type}.`,
      );
    }
  }

  for (const expected of requirement.requiredPrimaryKeys ?? []) {
    const table = findTable(schema, expected.table);
    const column = findColumn(table, expected.column);
    if (!column?.isPrimaryKey) {
      details.push(`Column "${expected.table}.${expected.column}" should be a primary key.`);
    }
  }

  for (const expected of requirement.requiredForeignKeys ?? []) {
    const table = findTable(schema, expected.table);
    const column = findColumn(table, expected.column);
    const reference = column?.references;
    if (
      !reference ||
      normalizeName(reference.table) !== normalizeName(expected.references.table) ||
      normalizeName(reference.column) !== normalizeName(expected.references.column)
    ) {
      details.push(
        `Column "${expected.table}.${expected.column}" should reference "${expected.references.table}.${expected.references.column}".`,
      );
    }
  }

  if (requirement.disallowRepeatingGroups) {
    const suspicious = schema.tables.flatMap((table) =>
      table.columns
        .filter((column) => /\d$|_1$|_2$|_3$/.test(normalizeName(column.name)))
        .map((column) => `${table.name}.${column.name}`),
    );
    if (suspicious.length > 0) {
      details.push(`Avoid repeating group columns: ${suspicious.join(", ")}.`);
    }
  }

  return { passed: details.length === 0, details };
}

export function gradeSchemaTask(schema: SchemaModel, task: SchemaTask): GradeResult {
  const result = gradeSchemaRequirement(schema, task.schemaRequirement);
  const completedChecks = countSchemaChecks(task.schemaRequirement) - result.details.length;
  const totalChecks = Math.max(1, countSchemaChecks(task.schemaRequirement));
  const score = result.passed ? 100 : Math.max(20, Math.round((completedChecks / totalChecks) * 80));

  return {
    passed: result.passed,
    score,
    trust: result.passed ? 92 : 58,
    latency: result.passed ? 88 : 70,
    storageCost: result.passed ? 42 : 65,
    budget: result.passed ? 84 : 64,
    feedback: result.passed ? task.successText : task.failureFeedback,
    details: result.passed ? ["Schema rubric passed."] : result.details,
  };
}

function countSchemaChecks(requirement: SchemaRequirement) {
  return (
    (requirement.requiredTables?.length ?? 0) +
    (requirement.requiredColumns?.length ?? 0) +
    (requirement.requiredPrimaryKeys?.length ?? 0) +
    (requirement.requiredForeignKeys?.length ?? 0) +
    (requirement.disallowRepeatingGroups ? 1 : 0)
  );
}

export function addTable(schema: SchemaModel, name: string): SchemaModel {
  const normalized = normalizeName(name);
  if (!normalized || findTable(schema, normalized)) {
    return schema;
  }
  return {
    tables: [
      ...schema.tables,
      {
        id: crypto.randomUUID(),
        name: normalized,
        columns: [
          {
            id: crypto.randomUUID(),
            name: "id",
            type: "INTEGER",
            isPrimaryKey: true,
            nullable: false,
          },
        ],
      },
    ],
  };
}

export function addColumn(
  schema: SchemaModel,
  tableId: string,
  column: Omit<SchemaColumn, "id">,
): SchemaModel {
  return {
    tables: schema.tables.map((table) =>
      table.id === tableId
        ? {
            ...table,
            columns: [
              ...table.columns,
              {
                ...column,
                id: crypto.randomUUID(),
                name: normalizeName(column.name),
              },
            ],
          }
        : table,
    ),
  };
}
