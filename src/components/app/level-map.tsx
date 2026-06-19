"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CheckCircle2, Circle, LockKeyhole, Play } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { GradeTierBadge } from "@/components/app/score-breakdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { chapters, levels } from "@/lib/game/levels";
import { getGradeTier } from "@/lib/game/progression";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/lib/state/use-game-store";

export function LevelMap() {
  const { save, hydrated, hydrate } = useGameStore();

  useEffect(() => {
    if (!hydrated) {
      void hydrate();
    }
  }, [hydrate, hydrated]);

  const unlocked = new Set(save.unlockedLevels);
  const completed = new Set(save.completedLevelIds);

  return (
    <AppShell>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Badge variant="outline">Sequential mastery path</Badge>
          <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">Level Map</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            Difficulty rises one concept at a time, then mixes old skills back in for
            retrieval practice.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6">
        {chapters.map((chapter) => {
          const chapterLevels = levels.filter((level) => level.chapter === chapter);
          return (
            <div key={chapter} className="grid gap-3">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold">{chapter}</h2>
                <span className="text-sm text-muted-foreground">
                  {chapterLevels.length} missions
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {chapterLevels.map((level) => {
                  const isComplete = completed.has(level.id);
                  const isUnlocked = unlocked.has(level.id) || isComplete;
                  const bestScore = save.scores[level.id];
                  return (
                    <Card
                      key={level.id}
                      className={cn(
                        "relative overflow-hidden",
                        !isUnlocked && "bg-muted/30",
                        isComplete && "border-emerald-500/40",
                      )}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between gap-3">
                          <Badge
                            variant={
                              isComplete
                                ? "success"
                                : isUnlocked
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {level.order.toString().padStart(2, "0")} {level.difficulty}
                          </Badge>
                          {isComplete ? (
                            <CheckCircle2
                              className="h-5 w-5 text-emerald-500"
                              aria-label="Complete"
                            />
                          ) : isUnlocked ? (
                            <Circle
                              className="h-5 w-5 text-primary"
                              aria-label="Unlocked"
                            />
                          ) : (
                            <LockKeyhole
                              className="h-5 w-5 text-muted-foreground"
                              aria-label="Locked"
                            />
                          )}
                        </div>
                        <CardTitle>{level.title}</CardTitle>
                        <CardDescription>{level.scenario}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted/35 px-3 py-2 text-sm">
                          <span className="text-muted-foreground">Best run</span>
                          {bestScore === undefined ? (
                            <Badge variant="outline">Unranked</Badge>
                          ) : (
                            <div className="flex items-center gap-2">
                              <GradeTierBadge tier={getGradeTier(bestScore, true)} />
                              <span className="font-mono font-medium">{bestScore}</span>
                            </div>
                          )}
                        </div>
                        <ul className="grid gap-1 text-sm text-muted-foreground">
                          {level.objectives.slice(0, 3).map((objective) => (
                            <li key={objective}>{objective}</li>
                          ))}
                        </ul>
                        <Button
                          asChild
                          disabled={!isUnlocked}
                          variant={isComplete ? "outline" : "default"}
                        >
                          <Link
                            href={isUnlocked ? `/play/${level.id}` : "#"}
                            aria-disabled={!isUnlocked}
                            tabIndex={isUnlocked ? 0 : -1}
                          >
                            <Play className="h-4 w-4" aria-hidden="true" />
                            {isComplete ? "Replay" : isUnlocked ? "Start" : "Locked"}
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </AppShell>
  );
}
