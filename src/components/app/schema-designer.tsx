"use client";

import { useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { KeyRound, Link2, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { addColumn, addTable, cloneSchema, generateDDL, normalizeName } from "@/lib/game/schema";
import type { SchemaColumn, SchemaModel, SchemaTable } from "@/lib/game/types";

interface SchemaDesignerProps {
  schema: SchemaModel;
  starterSchema: SchemaModel;
  onChange: (schema: SchemaModel) => void;
}

const columnTypes: SchemaColumn["type"][] = ["INTEGER", "TEXT", "REAL", "NUMERIC", "BOOLEAN", "DATE"];
type TableNodeData = SchemaTable & Record<string, unknown>;

export function SchemaDesigner({ schema, starterSchema, onChange }: SchemaDesignerProps) {
  const [selectedTableId, setSelectedTableId] = useState(schema.tables[0]?.id ?? "");
  const [tableName, setTableName] = useState("");
  const [columnName, setColumnName] = useState("");
  const [columnType, setColumnType] = useState<SchemaColumn["type"]>("TEXT");
  const [isPrimaryKey, setIsPrimaryKey] = useState(false);
  const [foreignKeyTarget, setForeignKeyTarget] = useState("");

  const selectedTable = schema.tables.find((table) => table.id === selectedTableId) ?? schema.tables[0];
  const nodes = useMemo<Node<TableNodeData>[]>(() => {
    return schema.tables.map((table, index) => ({
      id: table.id,
      type: "tableNode",
      position: {
        x: (index % 3) * 260,
        y: Math.floor(index / 3) * 220,
      },
      data: table as TableNodeData,
    }));
  }, [schema.tables]);

  const edges = useMemo<Edge[]>(() => {
    return schema.tables.flatMap((table) =>
      table.columns.flatMap((column) =>
        column.references
          ? [
              {
                id: `${table.id}-${column.id}-fk`,
                source: table.id,
                target:
                  schema.tables.find(
                    (target) => normalizeName(target.name) === normalizeName(column.references?.table ?? ""),
                  )?.id ?? column.references.table,
                label: `${column.name} -> ${column.references.table}.${column.references.column}`,
                animated: true,
              },
            ]
          : [],
      ),
    );
  }, [schema.tables]);

  function createTable() {
    const next = addTable(schema, tableName);
    onChange(next);
    setTableName("");
    setSelectedTableId(next.tables[next.tables.length - 1]?.id ?? "");
  }

  function createColumn() {
    if (!selectedTable || !columnName.trim()) {
      return;
    }

    const [targetTable, targetColumn] = foreignKeyTarget.split(".");
    const next = addColumn(schema, selectedTable.id, {
      name: columnName,
      type: columnType,
      isPrimaryKey,
      nullable: !isPrimaryKey,
      references:
        targetTable && targetColumn
          ? {
              table: targetTable,
              column: targetColumn,
            }
          : undefined,
    });
    onChange(next);
    setColumnName("");
    setColumnType("TEXT");
    setIsPrimaryKey(false);
    setForeignKeyTarget("");
  }

  function reset() {
    const next = cloneSchema(starterSchema);
    onChange(next);
    setSelectedTableId(next.tables[0]?.id ?? "");
  }

  return (
    <Card className="min-w-0">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>ERD Canvas</CardTitle>
            <CardDescription>Model entities, primary keys, and relationships</CardDescription>
          </div>
          <Button type="button" variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="h-[430px] overflow-hidden rounded-md border border-border bg-card command-grid">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={{ tableNode: TableNode }}
            fitView
            onNodeClick={(_, node) => setSelectedTableId(node.id)}
          >
            <Background />
            <Controls />
          </ReactFlow>
        </div>

        <div className="grid content-start gap-4">
          <div className="rounded-md border border-border p-3">
            <label className="text-sm font-medium" htmlFor="table-name">New table</label>
            <div className="mt-2 flex gap-2">
              <input
                id="table-name"
                value={tableName}
                onChange={(event) => setTableName(event.target.value)}
                className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm"
                placeholder="customers"
              />
              <Button type="button" size="icon" onClick={createTable} aria-label="Add table">
                <Plus className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="rounded-md border border-border p-3">
            <label className="text-sm font-medium" htmlFor="selected-table">Selected table</label>
            <select
              id="selected-table"
              value={selectedTable?.id ?? ""}
              onChange={(event) => setSelectedTableId(event.target.value)}
              className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              {schema.tables.map((table) => (
                <option key={table.id} value={table.id}>
                  {table.name}
                </option>
              ))}
            </select>
            <div className="mt-3 grid gap-2">
              <input
                value={columnName}
                onChange={(event) => setColumnName(event.target.value)}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                placeholder="column_name"
                aria-label="Column name"
              />
              <select
                value={columnType}
                onChange={(event) => setColumnType(event.target.value as SchemaColumn["type"])}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                aria-label="Column type"
              >
                {columnTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isPrimaryKey}
                  onChange={(event) => setIsPrimaryKey(event.target.checked)}
                />
                Primary key
              </label>
              <select
                value={foreignKeyTarget}
                onChange={(event) => setForeignKeyTarget(event.target.value)}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                aria-label="Foreign key target"
              >
                <option value="">No foreign key</option>
                {schema.tables.flatMap((table) =>
                  table.columns
                    .filter((column) => column.isPrimaryKey)
                    .map((column) => (
                      <option key={`${table.name}.${column.name}`} value={`${table.name}.${column.name}`}>
                        {table.name}.{column.name}
                      </option>
                    )),
                )}
              </select>
              <Button type="button" onClick={createColumn} disabled={!selectedTable}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Column
              </Button>
            </div>
          </div>

          <div className="rounded-md border border-border bg-muted/40 p-3">
            <div className="mb-2 text-sm font-medium">Generated DDL</div>
            <pre className="max-h-44 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
              {schema.tables.length === 0 ? "-- Create tables to generate DDL." : generateDDL(schema)}
            </pre>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TableNode({ data }: NodeProps<Node<TableNodeData>>) {
  return (
    <div className="min-w-[220px] overflow-hidden rounded-md border border-border bg-card text-card-foreground shadow-sm">
      <div className="border-b border-border bg-muted px-3 py-2 text-sm font-semibold">
        {data.name}
      </div>
      <div className="grid">
        {data.columns.map((column) => (
          <div key={column.id} className="flex items-center justify-between gap-3 border-b border-border px-3 py-2 text-xs last:border-0">
            <span className="flex min-w-0 items-center gap-2">
              {column.isPrimaryKey ? (
                <KeyRound className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
              ) : column.references ? (
                <Link2 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              ) : (
                <span className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate font-mono">{column.name}</span>
            </span>
            <span className="font-mono text-muted-foreground">{column.type}</span>
          </div>
        ))}
      </div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
