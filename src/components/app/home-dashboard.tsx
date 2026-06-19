"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, CheckCircle2, Database, Gauge, Network, TimerReset } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { chapters, getRecommendedLevel, levels } from "@/lib/game/levels";
import { useGameStore } from "@/lib/state/use-game-store";

export function HomeDashboard() {
  const { save, hydrated, hydrate } = useGameStore();

  useEffect(() => {
    if (!hydrated) {
      void hydrate();
    }
  }, [hydrate, hydrated]);

  const completed = save.completedLevelIds.length;
  const progress = Math.round((completed / levels.length) * 100);
  const recommended = getRecommendedLevel(save.completedLevelIds);
  const recentAttempts = save.attempts.slice(-4).reverse();
  const averageScore =
    Object.values(save.scores).length === 0
      ? 0
      : Math.round(
          Object.values(save.scores).reduce((total, score) => total + score, 0) /
            Object.values(save.scores).length,
        );

  return (
    <AppShell>
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge variant="success">Local-first PWA</Badge>
              <Badge variant="outline">SQLite in browser</Badge>
              <Badge variant="outline">18 missions</Badge>
            </div>
            <h1 className="max-w-3xl text-2xl font-semibold tracking-normal sm:text-3xl">
              Command the data floor: schema, query, index, ship.
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
              Complete tycoon missions that grade real SQL, database design, and index choices while saving progress on this device.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={`/play/${recommended.id}`}>
                  Continue Mission <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/levels">Open Level Map</Link>
              </Button>
            </div>
          </div>
          <Card className="self-start">
            <CardHeader>
              <CardTitle>Next Dispatch</CardTitle>
              <CardDescription>{recommended.chapter}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-lg font-semibold">{recommended.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{recommended.scenario}</p>
              </div>
              <Progress value={progress} aria-label="Overall mission progress" />
              <div className="flex items-center justify-between text-sm">
                <span>{completed} of {levels.length} complete</span>
                <span className="font-medium">{progress}%</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4">
        <MetricCard icon={CheckCircle2} label="Completed" value={completed} detail={`${levels.length} total levels`} />
        <MetricCard icon={Gauge} label="Average Score" value={averageScore} detail="Best score per level" />
        <MetricCard icon={Database} label="Unlocked" value={save.unlockedLevels.length} detail="Sequential release path" />
        <MetricCard icon={TimerReset} label="Attempts" value={save.attempts.length} detail="Local replay history" />
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-8 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-4 md:grid-cols-2">
          {chapters.map((chapter) => {
            const chapterLevels = levels.filter((level) => level.chapter === chapter);
            const chapterDone = chapterLevels.filter((level) => save.completedLevelIds.includes(level.id)).length;
            return (
              <Card key={chapter}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Network className="h-4 w-4 text-primary" aria-hidden="true" />
                    {chapter}
                  </CardTitle>
                  <CardDescription>{chapterDone} of {chapterLevels.length} missions complete</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Progress value={Math.round((chapterDone / chapterLevels.length) * 100)} />
                  <div className="grid gap-2">
                    {chapterLevels.slice(0, 3).map((level) => (
                      <Link
                        className="rounded-md border border-border px-3 py-2 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={`/play/${level.id}`}
                        key={level.id}
                      >
                        <span className="font-medium">{level.order}. {level.title}</span>
                        <span className="ml-2 text-muted-foreground">{level.difficulty}</span>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Recent Attempts</CardTitle>
            <CardDescription>Stored only in this browser</CardDescription>
          </CardHeader>
          <CardContent>
            {recentAttempts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No attempts yet. Start with Catalog Scout.</p>
            ) : (
              <div className="grid gap-3">
                {recentAttempts.map((attempt) => (
                  <div key={attempt.id} className="rounded-md border border-border p-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium">{attempt.levelId}</span>
                      <Badge variant={attempt.passed ? "success" : "warning"}>
                        {attempt.passed ? "passed" : "retry"}
                      </Badge>
                    </div>
                    <div className="mt-2 text-muted-foreground">Score {attempt.score}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
          <Icon className="h-5 w-5" aria-hidden={true} />
        </span>
        <span>
          <span className="block text-2xl font-semibold">{value}</span>
          <span className="block text-sm font-medium">{label}</span>
          <span className="block text-xs text-muted-foreground">{detail}</span>
        </span>
      </CardContent>
    </Card>
  );
}
