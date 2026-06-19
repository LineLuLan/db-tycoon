"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, X } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { MetricsHud } from "@/components/app/metrics-hud";
import { SchemaDesigner } from "@/components/app/schema-designer";
import { SqlConsole } from "@/components/app/sql-console";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getNextLevel } from "@/lib/game/levels";
import { cloneSchema, gradeSchemaTask } from "@/lib/game/schema";
import { gradeIndexTask, gradeSqlTask } from "@/lib/game/scoring";
import type { GameTask, GradeResult, Level, SchemaModel, SqlRunResult } from "@/lib/game/types";
import { useGameStore } from "@/lib/state/use-game-store";

export function PlayClient({ level }: { level: Level }) {
  const { save, hydrated, hydrate, recordAttempt, updateWorkspace } = useGameStore();
  const [activeTaskIndex, setActiveTaskIndex] = useState(0);
  const [sqlText, setSqlText] = useState(level.starterSql);
  const [schema, setSchema] = useState<SchemaModel>(() => cloneSchema(level.starterSchema));
  const [feedback, setFeedback] = useState<GradeResult>();
  const [hintsUsed, setHintsUsed] = useState(0);
  const [completeOpen, setCompleteOpen] = useState(false);
  const restoredWorkspaceRef = useRef<string | null>(null);
  const task = level.tasks[activeTaskIndex];
  const nextLevel = getNextLevel(level.id);

  useEffect(() => {
    if (!hydrated) {
      void hydrate();
    }
  }, [hydrate, hydrated]);

  useEffect(() => {
    const workspace = save.currentWorkspace;
    if (
      hydrated &&
      workspace?.levelId === level.id &&
      restoredWorkspaceRef.current !== workspace.levelId
    ) {
      const timeout = window.setTimeout(() => {
        setSqlText(workspace.sql);
        setSchema(cloneSchema(workspace.schema));
        restoredWorkspaceRef.current = workspace.levelId;
      }, 0);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [hydrated, level.id, save.currentWorkspace]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void updateWorkspace({ levelId: level.id, sql: sqlText, schema });
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [level.id, schema, sqlText, updateWorkspace]);

  const finalizeTask = useCallback(async (taskToFinalize: GameTask, grade: GradeResult, elapsedMs: number) => {
    const isLastTask = activeTaskIndex === level.tasks.length - 1;
    await recordAttempt(
      {
        levelId: level.id,
        taskId: taskToFinalize.id,
        kind: taskToFinalize.kind,
        passed: grade.passed,
        score: grade.score,
        feedback: grade.feedback,
        hintsUsed,
        elapsedMs,
      },
      { completeLevel: grade.passed && isLastTask },
    );

    if (!grade.passed) {
      return;
    }
    if (isLastTask) {
      setCompleteOpen(true);
      return;
    }
    setActiveTaskIndex((index) => index + 1);
  }, [activeTaskIndex, hintsUsed, level.id, level.tasks.length, recordAttempt]);

  const handleSqlSubmit = useCallback(
    async (result: SqlRunResult, elapsedMs: number) => {
      if (task.kind !== "sql" && task.kind !== "index") {
        return;
      }

      const grade =
        task.kind === "sql"
          ? gradeSqlTask(result, task, { hintsUsed, elapsedMs })
          : gradeIndexTask(result, task, { hintsUsed, elapsedMs });

      setFeedback(grade);
      await finalizeTask(task, grade, elapsedMs);
    },
    [finalizeTask, hintsUsed, task],
  );

  async function handleSchemaSubmit() {
    if (task.kind !== "schema") {
      return;
    }
    const started = performance.now();
    const grade = gradeSchemaTask(schema, task);
    const elapsedMs = performance.now() - started;
    setFeedback(grade);
    await finalizeTask(task, grade, elapsedMs);
  }

  const visibleHints = useMemo(() => level.hints.slice(0, hintsUsed), [hintsUsed, level.hints]);
  const completed = save.completedLevelIds.includes(level.id);

  return (
    <AppShell>
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/levels">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Level Map
                </Link>
              </Button>
              <Badge variant={completed ? "success" : "secondary"}>{level.chapter}</Badge>
              <Badge variant="outline">{level.difficulty}</Badge>
            </div>
            <h1 className="text-2xl font-semibold sm:text-3xl">{level.title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{level.brief}</p>
          </div>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Active Task</CardTitle>
              <CardDescription>
                Task {activeTaskIndex + 1} of {level.tasks.length}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Badge variant="outline">{task.kind.toUpperCase()}</Badge>
              <p className="text-sm leading-6">{task.prompt}</p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setHintsUsed((count) => Math.min(level.hints.length, count + 1))}
                  disabled={hintsUsed >= level.hints.length}
                >
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  Hint
                </Button>
                {task.kind === "schema" && (
                  <Button type="button" size="sm" onClick={handleSchemaSubmit}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Check Schema
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-5 sm:px-6">
        <MetricsHud grade={feedback} />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
          <div className="grid gap-4">
            <SchemaDesigner schema={schema} starterSchema={level.starterSchema} onChange={setSchema} />
          </div>
          <div className="grid content-start gap-4">
            <SqlConsole
              value={sqlText}
              seedSql={level.seedSql}
              onChange={setSqlText}
              onSubmit={handleSqlSubmit}
            />
            <FeedbackPanel feedback={feedback} hints={visibleHints} />
          </div>
        </div>
      </section>

      <Dialog.Root open={completeOpen} onOpenChange={setCompleteOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 grid w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border border-border bg-card p-5 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="text-lg font-semibold">Mission Complete</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                  Score {feedback?.score ?? 0}. Progress has been saved locally.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <Button type="button" size="icon" variant="ghost" aria-label="Close completion modal">
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Dialog.Close>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href="/levels">Level Map</Link>
              </Button>
              {nextLevel && (
                <Button asChild>
                  <Link href={`/play/${nextLevel.id}`}>
                    Next Mission <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </AppShell>
  );
}

function FeedbackPanel({ feedback, hints }: { feedback?: GradeResult; hints: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Feedback Panel</CardTitle>
        <CardDescription>Deterministic mission grading</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {feedback ? (
          <div
            className={`rounded-md border p-3 text-sm ${
              feedback.passed
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-amber-500/40 bg-amber-500/10"
            }`}
          >
            <div className="font-medium">{feedback.feedback}</div>
            <ul className="mt-2 grid gap-1 text-muted-foreground">
              {feedback.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
            Submit a schema or SQL attempt to receive mission feedback.
          </div>
        )}
        <div>
          <div className="mb-2 text-sm font-medium">Hints</div>
          {hints.length === 0 ? (
            <p className="text-sm text-muted-foreground">Hints are hidden until requested.</p>
          ) : (
            <ol className="grid gap-2 text-sm text-muted-foreground">
              {hints.map((hint, index) => (
                <li key={hint}>
                  {index + 1}. {hint}
                </li>
              ))}
            </ol>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
