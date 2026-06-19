"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { sql } from "@codemirror/lang-sql";
import { Loader2, Play, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
      {result.plan.length > 0 && (
        <div className="rounded-md border border-border bg-muted/60 p-3 text-xs text-muted-foreground">
          <div className="mb-1 font-medium text-foreground">Query Plan</div>
          {result.plan.map((line) => (
            <div key={line} className="font-mono">
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
