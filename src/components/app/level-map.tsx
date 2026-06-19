"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  Building2,
  CheckCircle2,
  Circle,
  Eye,
  Factory,
  LockKeyhole,
  MapPinned,
  Play,
  Route,
} from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import {
  describeSideContractConstraints,
  getSideContractsForLevel,
  isSideContractUnlocked,
} from "@/lib/game/contracts";
import { districts, getDistrictByChapter } from "@/lib/game/districts";
import {
  buildHiddenDistrictNodes,
  getHiddenNodesForChapter,
  type HiddenDistrictNodeView,
} from "@/lib/game/hidden-nodes";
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
  const districtIcons = [MapPinned, Building2, Route, Factory];
  const hiddenNodes = buildHiddenDistrictNodes({
    completedLevelIds: save.completedLevelIds,
    scores: save.scores,
    attempts: save.attempts,
    purchasedOfficeUpgradeIds: save.purchasedOfficeUpgradeIds,
  });

  return (
    <AppShell>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Badge variant="outline">Data city explore map</Badge>
          <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">District Map</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            Explore database districts one concept at a time. Core routes stay sequential,
            while each district now shows what it teaches, what is open, and what still
            needs a better operator run.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4">
        {districts.map((district, index) => {
          const DistrictIcon = districtIcons[index] ?? MapPinned;
          const districtLevels = levels.filter(
            (level) => level.chapter === district.chapter,
          );
          const completedCount = districtLevels.filter((level) =>
            completed.has(level.id),
          ).length;
          const unlockedCount = districtLevels.filter(
            (level) => unlocked.has(level.id) || completed.has(level.id),
          ).length;
          const progress = Math.round((completedCount / districtLevels.length) * 100);
          const isOpen = unlockedCount > 0;
          const districtHiddenNodes = getHiddenNodesForChapter(
            hiddenNodes,
            district.chapter,
          );
          const securedHiddenNodes = districtHiddenNodes.filter(
            (node) => node.status === "secured",
          ).length;
          const visibleHiddenNodes = districtHiddenNodes.filter(
            (node) => node.status !== "hidden",
          ).length;

          return (
            <Card
              key={district.chapter}
              className={cn(!isOpen && "bg-muted/30")}
              aria-label={`${district.name} district`}
            >
              <CardContent className="grid gap-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                    <DistrictIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <Badge variant={isOpen ? "secondary" : "outline"}>
                    {isOpen ? `${unlockedCount} open` : "Locked"}
                  </Badge>
                </div>
                <div>
                  <div className="font-semibold">{district.name}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {district.concept}
                  </div>
                </div>
                <Progress value={progress} aria-label={`${district.name} progress`} />
                <div className="text-xs text-muted-foreground">
                  {completedCount} of {districtLevels.length} contracts complete
                </div>
                <div className="rounded-md border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                  {securedHiddenNodes} secured · {visibleHiddenNodes} revealed signal(s)
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-8 sm:px-6">
        {chapters.map((chapter) => {
          const chapterLevels = levels.filter((level) => level.chapter === chapter);
          const district = getDistrictByChapter(chapter);
          const completedCount = chapterLevels.filter((level) =>
            completed.has(level.id),
          ).length;
          const districtProgress = Math.round(
            (completedCount / chapterLevels.length) * 100,
          );
          const chapterHiddenNodes = getHiddenNodesForChapter(hiddenNodes, chapter);
          return (
            <div key={chapter} className="grid gap-3">
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{chapter}</Badge>
                      {district && <Badge variant="secondary">{district.concept}</Badge>}
                    </div>
                    <h2 className="mt-3 text-xl font-semibold">
                      {district?.name ?? chapter}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                      {district?.description ??
                        "Complete contracts to unlock the next database concept."}
                    </p>
                  </div>
                  <div className="min-w-48">
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span className="text-muted-foreground">District progress</span>
                      <span className="font-medium">{districtProgress}%</span>
                    </div>
                    <Progress
                      value={districtProgress}
                      aria-label={`${district?.name ?? chapter} district progress`}
                    />
                  </div>
                </div>
              </div>
              <HiddenSignals nodes={chapterHiddenNodes} />
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {chapterLevels.map((level) => {
                  const isComplete = completed.has(level.id);
                  const isUnlocked = unlocked.has(level.id) || isComplete;
                  const bestScore = save.scores[level.id];
                  const levelContracts = getSideContractsForLevel(level.id);
                  const previousLevel = levels.find(
                    (candidate) => candidate.order === level.order - 1,
                  );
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
                        {!isUnlocked && (
                          <div className="rounded-md border border-dashed border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                            Unlock by completing{" "}
                            <span className="font-medium text-foreground">
                              {previousLevel?.title ?? "the previous contract"}
                            </span>
                            .
                          </div>
                        )}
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
                        {levelContracts.length > 0 && (
                          <div className="grid gap-2 rounded-md border border-border bg-muted/25 p-3">
                            <div className="text-sm font-medium">Side Contracts</div>
                            {levelContracts.map((contract) => {
                              const contractUnlocked = isSideContractUnlocked(
                                contract,
                                save.completedLevelIds,
                              );
                              const mastered = save.attempts.some(
                                (attempt) =>
                                  attempt.contractId === contract.id && attempt.passed,
                              );
                              return (
                                <div
                                  key={contract.id}
                                  className="grid gap-2 rounded-md border border-border bg-card p-3"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <div className="text-sm font-medium">
                                        {contract.title}
                                      </div>
                                      <div className="mt-1 text-xs leading-5 text-muted-foreground">
                                        {describeSideContractConstraints(contract)}
                                      </div>
                                    </div>
                                    <Badge
                                      variant={
                                        mastered
                                          ? "success"
                                          : contractUnlocked
                                            ? "secondary"
                                            : "outline"
                                      }
                                    >
                                      {mastered
                                        ? "Mastered"
                                        : contractUnlocked
                                          ? "Open"
                                          : "Locked"}
                                    </Badge>
                                  </div>
                                  <p className="text-xs leading-5 text-muted-foreground">
                                    {contract.brief}
                                  </p>
                                  <p className="text-xs leading-5 text-muted-foreground">
                                    {contract.sourceInspiration}
                                  </p>
                                  <Button
                                    asChild
                                    size="sm"
                                    variant={mastered ? "outline" : "secondary"}
                                    disabled={!contractUnlocked}
                                  >
                                    <Link
                                      href={
                                        contractUnlocked
                                          ? `/play/${level.id}?contract=${contract.id}`
                                          : "#"
                                      }
                                      aria-disabled={!contractUnlocked}
                                      tabIndex={contractUnlocked ? 0 : -1}
                                    >
                                      <Play className="h-4 w-4" aria-hidden="true" />
                                      {mastered
                                        ? "Replay Contract"
                                        : contractUnlocked
                                          ? "Start Contract"
                                          : "Complete Base Mission"}
                                    </Link>
                                  </Button>
                                </div>
                              );
                            })}
                          </div>
                        )}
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

function HiddenSignals({ nodes }: { nodes: HiddenDistrictNodeView[] }) {
  if (nodes.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {nodes.map((node) => (
        <Card
          className={cn(
            "border-dashed",
            node.status === "secured" && "border-emerald-500/40",
            node.status === "hidden" && "bg-muted/25",
          )}
          key={node.id}
        >
          <CardContent className="grid gap-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Eye className="h-4 w-4 text-primary" aria-hidden="true" />
                  Hidden Signal
                </div>
                <div className="mt-1 text-xs uppercase tracking-normal text-muted-foreground">
                  {node.codename}
                </div>
              </div>
              <Badge variant={getHiddenNodeBadgeVariant(node.status)}>
                {node.statusLabel}
              </Badge>
            </div>

            <div>
              <div className="font-semibold">{node.title}</div>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {node.description}
              </p>
            </div>

            <div className="grid gap-2 text-xs text-muted-foreground">
              <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                Reveal: {node.revealText}
              </div>
              <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                Secure: {node.secureText}
              </div>
              <div className="rounded-md bg-muted/35 px-3 py-2 text-foreground">
                {node.rewardLabel}
              </div>
            </div>

            {node.ctaHref ? (
              <Button
                asChild
                size="sm"
                variant={node.status === "secured" ? "outline" : "default"}
              >
                <Link href={node.ctaHref}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {node.ctaLabel}
                </Link>
              </Button>
            ) : (
              <Button disabled size="sm" variant="outline">
                <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                {node.ctaLabel}
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function getHiddenNodeBadgeVariant(status: HiddenDistrictNodeView["status"]) {
  if (status === "secured") {
    return "success";
  }
  if (status === "revealed") {
    return "secondary";
  }
  return "outline";
}
