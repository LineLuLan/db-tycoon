"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { sql } from "@codemirror/lang-sql";
import { Activity, Gauge, HardDrive, Loader2, Play, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buildQueryPlanSummary, type QueryPlanStage } from "@/lib/game/query-plan";
import type { SqlRunResult } from "@/lib/game/types";

interface SqlConsoleProps {
  value: string;
  seedSql: string;
  onChange: (value: string) => void;
  onSubmit: (result: SqlRunResult, elapsedMs: number) => void;
}

export function SqlConsole({ value, seedSql, onChange, onSubmit }: SqlConsoleProps) {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SqlRunResult>();
  const workerRef = useRef<Worker | null>(null);
  const onSubmitRef = useRef(onSubmit);
  const pendingRef = useRef<Map<string, { startedAt: number }>>(new Map());
  const extensions = useMemo(() => [sql()], []);

  useEffect(() => {
    onSubmitRef.current = onSubmit;
  }, [onSubmit]);

  useEffect(() => {
    workerRef.current = new Worker(
      new URL("../../workers/sql.worker.ts", import.meta.url),
    );
    const worker = workerRef.current;
    worker.onmessage = (
      event: MessageEvent<{ requestId: string; result: SqlRunResult }>,
    ) => {
      const pending = pendingRef.current.get(event.data.requestId);
      pendingRef.current.delete(event.data.requestId);
      const elapsedMs = pending ? performance.now() - pending.startedAt : 0;
      setResult(event.data.result);
      setRunning(false);
      onSubmitRef.current(event.data.result, elapsedMs);
    };
    worker.onerror = () => {
      pendingRef.current.clear();
      setRunning(false);
    };
    worker.onmessageerror = () => {
      pendingRef.current.clear();
      setRunning(false);
    };
    return () => worker.terminate();
  }, []);

  function run() {
    if (!workerRef.current || running) {
      return;
    }
    const requestId = crypto.randomUUID();
    pendingRef.current.set(requestId, { startedAt: performance.now() });
    setRunning(true);
    workerRef.current.postMessage({ requestId, seedSql, userSql: value });
  }

  return (
    <Card className="min-w-0">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>SQL Console</CardTitle>
            <CardDescription>
              Runs against a fresh SQLite snapshot per attempt
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={run} disabled={running}>
              {running ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              Run
            </Button>
            <Button type="button" onClick={run} disabled={running}>
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="overflow-hidden rounded-md border border-border">
          <CodeMirror
            value={value}
            height="260px"
            basicSetup={{
              lineNumbers: true,
              foldGutter: true,
              highlightActiveLine: true,
              autocompletion: true,
            }}
            extensions={extensions}
            onChange={onChange}
            theme="dark"
          />
        </div>
        <ResultTable result={result} />
      </CardContent>
    </Card>
  );
}

function ResultTable({ result }: { result?: SqlRunResult }) {
  if (!result) {
    return (
      <div className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
        Run the query to preview rows, query plan details, and index metadata.
      </div>
    );
  }

  if (result.error) {
    return (
      <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
        {result.error}
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          <thead className="bg-muted text-left">
            <tr>
              {result.columns.map((column) => (
                <th key={column} className="border-b border-border px-3 py-2 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.length === 0 ? (
              <tr>
                <td
                  className="px-3 py-4 text-muted-foreground"
                  colSpan={Math.max(1, result.columns.length)}
                >
                  No rows returned.
                </td>
              </tr>
            ) : (
              result.rows.map((row, index) => (
                <tr key={index} className="border-b border-border last:border-0">
                  {result.columns.map((column) => (
                    <td key={column} className="px-3 py-2 font-mono text-xs">
                      {String(row[column] ?? "NULL")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <QueryPlanVisualizer plan={result.plan} />
    </div>
  );
}

function QueryPlanVisualizer({ plan }: { plan: string[] }) {
  if (plan.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-border p-3 text-xs text-muted-foreground">
        Query plan appears after the final SELECT runs.
      </div>
    );
  }

  const summary = buildQueryPlanSummary(plan);

  return (
    <div className="rounded-md border border-border bg-muted/45 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium">
            <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
            Access Path
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{summary.headline}</p>
        </div>
        <Badge variant={getPlanHealthBadgeVariant(summary.health)}>
          {summary.health}
        </Badge>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <PlanMetric label="Indexed" value={summary.indexedStages} />
        <PlanMetric label="Scans" value={summary.fullScans} />
        <PlanMetric label="Temp sort" value={summary.tempSorts} />
      </div>

      <div className="mt-3 grid gap-2">
        {summary.stages.map((stage, index) => (
          <PlanStageRow key={stage.id} stage={stage} index={index} />
        ))}
      </div>
    </div>
  );
}

function PlanMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border bg-background px-2 py-2">
      <div className="font-mono text-sm font-semibold">{value}</div>
      <div className="mt-0.5 text-muted-foreground">{label}</div>
    </div>
  );
}

function PlanStageRow({ stage, index }: { stage: QueryPlanStage; index: number }) {
  const Icon =
    stage.impact === "fast" ? Search : stage.impact === "costly" ? HardDrive : Gauge;

  return (
    <div className="rounded-md border border-border bg-background p-3 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="font-medium">
              {index + 1}. {stage.label}
            </div>
            <div className="mt-1 leading-5 text-muted-foreground">{stage.detail}</div>
          </div>
        </div>
        <Badge variant={getPlanImpactBadgeVariant(stage.impact)}>{stage.impact}</Badge>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-muted-foreground">
        {stage.tableName && (
          <span className="rounded-md border border-border px-2 py-1">
            table: {stage.tableName}
          </span>
        )}
        {stage.indexName && (
          <span className="rounded-md border border-border px-2 py-1">
            index: {stage.indexName}
          </span>
        )}
      </div>
      <div className="mt-2 overflow-x-auto rounded-md bg-muted/55 px-2 py-1 font-mono text-[0.6875rem] leading-5 text-muted-foreground">
        {stage.raw}
      </div>
    </div>
  );
}

function getPlanHealthBadgeVariant(
  health: ReturnType<typeof buildQueryPlanSummary>["health"],
) {
  if (health === "optimized") {
    return "success";
  }
  if (health === "needs-index") {
    return "warning";
  }
  return "secondary";
}

function getPlanImpactBadgeVariant(impact: QueryPlanStage["impact"]) {
  if (impact === "fast") {
    return "success";
  }
  if (impact === "costly") {
    return "warning";
  }
  return "secondary";
}
