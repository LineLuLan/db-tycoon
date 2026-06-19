"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  ArrowRight,
  Award,
  Building2,
  CalendarDays,
  CheckCircle2,
  Coins,
  Database,
  Gauge,
  Gem,
  Medal,
  Network,
  Route,
  ShieldCheck,
  Shuffle,
  Sparkles,
  TimerReset,
} from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { GradeTierBadge, ProgressionWallet } from "@/components/app/score-breakdown";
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
  isSideContractUnlocked,
} from "@/lib/game/contracts";
import { getDailyDispatch, isDailyDispatchComplete } from "@/lib/game/dispatch";
import {
  getWeeklyIncident,
  isWeeklyIncidentComplete,
  type WeeklyIncidentSeverity,
} from "@/lib/game/incidents";
import { chapters, getRecommendedLevel, levels } from "@/lib/game/levels";
import { buildMasteryTracks, type MasteryTrackSummary } from "@/lib/game/mastery";
import { buildOfficeUpgrades, type OfficeUpgradeView } from "@/lib/game/office";
import { getGradeTier } from "@/lib/game/progression";
import {
  buildGeneratedChallengeVariants,
  type GeneratedChallengeVariant,
  type GeneratedChallengeVariantStatus,
} from "@/lib/game/variants";
import { useGameStore } from "@/lib/state/use-game-store";

export function HomeDashboard() {
  const { save, hydrated, hydrate, purchaseUpgrade } = useGameStore();

  useEffect(() => {
    if (!hydrated) {
      void hydrate();
    }
  }, [hydrate, hydrated]);

  const completed = save.completedLevelIds.length;
  const progress = Math.round((completed / levels.length) * 100);
  const recommended = getRecommendedLevel(save.completedLevelIds);
  const masteryTracks = buildMasteryTracks({
    completedLevelIds: save.completedLevelIds,
    scores: save.scores,
    attempts: save.attempts,
    unlockedLevelIds: save.unlockedLevels,
  });
  const officeUpgrades = buildOfficeUpgrades({
    progression: save.progression,
    completedLevelCount: save.completedLevelIds.length,
    purchasedUpgradeIds: save.purchasedOfficeUpgradeIds,
  });
  const challengeVariants = buildGeneratedChallengeVariants({
    completedLevelIds: save.completedLevelIds,
    scores: save.scores,
    attempts: save.attempts,
  });
  const dailyDispatch = getDailyDispatch();
  const dailyUnlocked = isSideContractUnlocked(
    dailyDispatch.contract,
    save.completedLevelIds,
  );
  const dailyComplete = isDailyDispatchComplete({
    attempts: save.attempts,
    dispatch: dailyDispatch,
  });
  const weeklyIncident = getWeeklyIncident();
  const weeklyUnlocked = isSideContractUnlocked(
    weeklyIncident.contract,
    save.completedLevelIds,
  );
  const weeklyComplete = isWeeklyIncidentComplete({
    attempts: save.attempts,
    incident: weeklyIncident,
  });
  const recentAttempts = save.attempts.slice(-4).reverse();
  const bestScores = Object.values(save.scores);
  const bestScore = bestScores.length === 0 ? 0 : Math.max(...bestScores);
  const averageScore =
    bestScores.length === 0
      ? 0
      : Math.round(
          bestScores.reduce((total, score) => total + score, 0) / bestScores.length,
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
              <Badge variant="outline">Trophy runs</Badge>
            </div>
            <h1 className="max-w-3xl text-2xl font-semibold tracking-normal sm:text-3xl">
              Command the data floor: schema, query, index, ship.
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
              Complete tycoon missions that grade real SQL, database design, and index
              choices while saving progress on this device.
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
                <p className="mt-1 text-sm text-muted-foreground">
                  {recommended.scenario}
                </p>
              </div>
              <Progress value={progress} aria-label="Overall mission progress" />
              <div className="flex items-center justify-between text-sm">
                <span>
                  {completed} of {levels.length} complete
                </span>
                <span className="font-medium">{progress}%</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4">
        <MetricCard
          icon={CheckCircle2}
          label="Completed"
          value={completed}
          detail={`${levels.length} total levels`}
        />
        <MetricCard
          icon={Gauge}
          label="Average Score"
          value={averageScore}
          detail="Best score per level"
        />
        <MetricCard
          icon={Database}
          label="Unlocked"
          value={save.unlockedLevels.length}
          detail="Sequential release path"
        />
        <MetricCard
          icon={Award}
          label="Best Score"
          value={bestScore}
          detail="Replay target"
        />
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-8 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-4">
          <MasteryTracks tracks={masteryTracks} />
          <VariantLab variants={challengeVariants} />
          <div className="grid gap-4 md:grid-cols-2">
            {chapters.map((chapter) => {
              const chapterLevels = levels.filter((level) => level.chapter === chapter);
              const chapterDone = chapterLevels.filter((level) =>
                save.completedLevelIds.includes(level.id),
              ).length;
              return (
                <Card key={chapter}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Network className="h-4 w-4 text-primary" aria-hidden="true" />
                      {chapter}
                    </CardTitle>
                    <CardDescription>
                      {chapterDone} of {chapterLevels.length} missions complete
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Progress
                      value={Math.round((chapterDone / chapterLevels.length) * 100)}
                    />
                    <div className="grid gap-2">
                      {chapterLevels.slice(0, 3).map((level) => (
                        <Link
                          className="rounded-md border border-border px-3 py-2 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          href={`/play/${level.id}`}
                          key={level.id}
                        >
                          <span className="font-medium">
                            {level.order}. {level.title}
                          </span>
                          <span className="ml-2 text-muted-foreground">
                            {level.difficulty}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
        <div className="grid content-start gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
                Daily Data Dispatch
              </CardTitle>
              <CardDescription>{dailyDispatch.dateKey}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{dailyDispatch.contract.title}</div>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {dailyDispatch.contract.brief}
                  </p>
                </div>
                <Badge
                  variant={
                    dailyComplete ? "success" : dailyUnlocked ? "secondary" : "outline"
                  }
                >
                  {dailyComplete ? "Done" : dailyUnlocked ? "Open" : "Locked"}
                </Badge>
              </div>
              <div className="rounded-md border border-border bg-muted/35 p-3 text-xs leading-5 text-muted-foreground">
                {describeSideContractConstraints(dailyDispatch.contract)}
              </div>
              <Button asChild variant={dailyComplete ? "outline" : "default"}>
                <Link
                  href={
                    dailyUnlocked
                      ? `/play/${dailyDispatch.contract.baseLevelId}?contract=${dailyDispatch.contract.id}`
                      : `/play/${dailyDispatch.contract.baseLevelId}`
                  }
                >
                  {dailyComplete
                    ? "Replay Dispatch"
                    : dailyUnlocked
                      ? "Start Dispatch"
                      : "Open Base Mission"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TimerReset className="h-4 w-4 text-primary" aria-hidden="true" />
                Weekly Incident
              </CardTitle>
              <CardDescription>
                {weeklyIncident.incidentCode} | {weeklyIncident.responseWindowLabel}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{weeklyIncident.title}</div>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {weeklyIncident.brief}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={getIncidentSeverityVariant(weeklyIncident.severity)}>
                    {weeklyIncident.severity}
                  </Badge>
                  <Badge
                    variant={
                      weeklyComplete
                        ? "success"
                        : weeklyUnlocked
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {weeklyComplete ? "Done" : weeklyUnlocked ? "Open" : "Locked"}
                  </Badge>
                </div>
              </div>
              <div className="rounded-md border border-border bg-muted/35 p-3 text-xs leading-5 text-muted-foreground">
                {describeSideContractConstraints(weeklyIncident.contract)}
              </div>
              <Button asChild variant={weeklyComplete ? "outline" : "default"}>
                <Link
                  href={
                    weeklyUnlocked
                      ? `/play/${weeklyIncident.contract.baseLevelId}?contract=${weeklyIncident.contract.id}`
                      : `/play/${weeklyIncident.contract.baseLevelId}`
                  }
                >
                  {weeklyComplete
                    ? "Replay Incident"
                    : weeklyUnlocked
                      ? "Start Incident"
                      : "Open Base Mission"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Operator Wallet</CardTitle>
              <CardDescription>Saved on this device</CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressionWallet
                progression={save.progression}
                title="Local Economy"
                description="Earned from first clears, best-score gains, and badge runs"
              />
            </CardContent>
          </Card>
          <OfficeUpgrades
            upgrades={officeUpgrades}
            onPurchase={(upgradeId) => void purchaseUpgrade(upgradeId)}
          />
          <TrophyShelf scores={save.scores} attempts={save.attempts} />
          <Card>
            <CardHeader>
              <CardTitle>Recent Attempts</CardTitle>
              <CardDescription>Stored only in this browser</CardDescription>
            </CardHeader>
            <CardContent>
              {recentAttempts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No attempts yet. Start with Catalog Scout.
                </p>
              ) : (
                <div className="grid gap-3">
                  {recentAttempts.map((attempt) => (
                    <div
                      key={attempt.id}
                      className="rounded-md border border-border p-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium">{attempt.levelId}</span>
                        <Badge variant={attempt.passed ? "success" : "warning"}>
                          {attempt.passed ? "passed" : "retry"}
                        </Badge>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-muted-foreground">
                        <span>Score {attempt.score}</span>
                        {attempt.passed && (
                          <GradeTierBadge tier={getGradeTier(attempt.score, true)} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}

function VariantLab({ variants }: { variants: GeneratedChallengeVariant[] }) {
  const dateKey = variants[0]?.dateKey ?? "today";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shuffle className="h-4 w-4 text-primary" aria-hidden="true" />
          Variant Lab
        </CardTitle>
        <CardDescription>
          Generated replay routes for {dateKey}, tuned by local progress
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {variants.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Complete a mission to open generated replay routes.
          </p>
        ) : (
          variants.map((variant) => (
            <div
              className="rounded-md border border-border p-3 transition-colors hover:bg-muted/35"
              key={variant.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{variant.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {variant.subtitle}
                  </div>
                </div>
                <Badge variant={getVariantBadgeVariant(variant.status)}>
                  {variant.statusLabel}
                </Badge>
              </div>

              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {variant.brief}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {variant.tags.slice(0, 4).map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>

              <div className="mt-3 rounded-md bg-muted/45 px-3 py-2 text-xs leading-5 text-muted-foreground">
                <span className="font-medium text-foreground">{variant.directive}</span>
                <span className="mx-2 text-border">|</span>
                {variant.constraintsText}
              </div>

              <div className="mt-3 rounded-md border border-border bg-background px-3 py-2 text-xs leading-5 text-muted-foreground">
                {variant.rewardFocus}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  {variant.sourceInspiration}
                </span>
                <Button
                  asChild
                  size="sm"
                  variant={variant.status === "secured" ? "outline" : "default"}
                >
                  <Link href={variant.ctaHref}>
                    {variant.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function getVariantBadgeVariant(status: GeneratedChallengeVariantStatus) {
  if (status === "secured") {
    return "success";
  }
  if (status === "open") {
    return "secondary";
  }
  return "outline";
}

function OfficeUpgrades({
  upgrades,
  onPurchase,
}: {
  upgrades: OfficeUpgradeView[];
  onPurchase: (upgradeId: string) => void;
}) {
  const ownedCount = upgrades.filter((upgrade) => upgrade.status === "owned").length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
          Office Upgrades
        </CardTitle>
        <CardDescription>
          {ownedCount} of {upgrades.length} installed from local rewards
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {upgrades.map((upgrade) => {
          const disabled = upgrade.status !== "available" || !upgrade.canAfford;
          return (
            <div className="rounded-md border border-border p-3" key={upgrade.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {upgrade.title}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {upgrade.description}
                  </p>
                </div>
                <Badge variant={getOfficeUpgradeBadgeVariant(upgrade.status)}>
                  {getOfficeUpgradeStatusLabel(upgrade)}
                </Badge>
              </div>

              <div className="mt-3 rounded-md bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground">
                <span className="font-medium text-foreground">{upgrade.benefit}</span>
                <span className="mx-2 text-border">|</span>
                Unlock: {upgrade.unlockText}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1">
                    <Coins className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {upgrade.cost.credits}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1">
                    <Gem className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {upgrade.cost.insightShards}
                  </span>
                  <span className="rounded-md border border-border px-2 py-1 capitalize text-muted-foreground">
                    {upgrade.category}
                  </span>
                </div>
                <Button
                  aria-label={`Install ${upgrade.title}`}
                  disabled={disabled}
                  onClick={() => onPurchase(upgrade.id)}
                  size="sm"
                  variant={upgrade.status === "owned" ? "outline" : "default"}
                >
                  {getOfficeUpgradeButtonLabel(upgrade)}
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function getOfficeUpgradeStatusLabel(upgrade: OfficeUpgradeView) {
  if (upgrade.status === "owned") {
    return "Owned";
  }
  if (upgrade.status === "locked") {
    return "Locked";
  }
  return upgrade.canAfford ? "Available" : "Need resources";
}

function getOfficeUpgradeButtonLabel(upgrade: OfficeUpgradeView) {
  if (upgrade.status === "owned") {
    return "Owned";
  }
  if (upgrade.status === "locked") {
    return "Locked";
  }
  return upgrade.canAfford ? "Install Upgrade" : "Earn Resources";
}

function getOfficeUpgradeBadgeVariant(status: OfficeUpgradeView["status"]) {
  if (status === "owned") {
    return "success";
  }
  if (status === "locked") {
    return "outline";
  }
  return "secondary";
}

function MasteryTracks({ tracks }: { tracks: MasteryTrackSummary[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
          Mastery Tracks
        </CardTitle>
        <CardDescription>
          Skill licenses unlocked through stronger replays
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 lg:grid-cols-2">
        {tracks.map((track) => (
          <div
            className="rounded-md border border-border p-3 transition-colors hover:bg-muted/40"
            key={track.id}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Route className="h-4 w-4 text-primary" aria-hidden="true" />
                  {track.title}
                </div>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {track.description}
                </p>
              </div>
              <Badge variant={getTrackBadgeVariant(track.status)}>
                {track.statusLabel}
              </Badge>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <TrackProgressLine
                label="Missions"
                value={`${track.completedLevels}/${track.totalLevels}`}
                progress={track.percentComplete}
              />
              <TrackProgressLine
                label="Gold control"
                value={`${track.goldOrBetter}/${track.totalLevels}`}
                progress={track.qualityPercent}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <TrackStat label="Best" value={track.bestScore} />
              <TrackStat label="Platinum" value={track.platinum} />
              <TrackStat label="No hints" value={track.noHintClears} />
            </div>

            <div className="mt-3 rounded-md bg-muted/45 px-3 py-2 text-xs leading-5 text-muted-foreground">
              <span className="font-medium text-foreground">{track.rewardLabel}</span>
              <span className="mx-2 text-border">|</span>
              {track.nextAction}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function TrackProgressLine({
  label,
  value,
  progress,
}: {
  label: string;
  value: string;
  progress: number;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-muted-foreground">{value}</span>
      </div>
      <Progress value={progress} aria-label={`${label} mastery progress`} />
    </div>
  );
}

function TrackStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border bg-background px-2 py-2">
      <div className="font-mono text-sm font-semibold">{value}</div>
      <div className="mt-0.5 text-muted-foreground">{label}</div>
    </div>
  );
}

function getTrackBadgeVariant(status: MasteryTrackSummary["status"]) {
  if (status === "mastered") {
    return "success";
  }
  if (status === "learning") {
    return "warning";
  }
  if (status === "locked") {
    return "outline";
  }
  return "secondary";
}

function getIncidentSeverityVariant(severity: WeeklyIncidentSeverity) {
  if (severity === "critical") {
    return "warning";
  }
  if (severity === "watch") {
    return "outline";
  }
  return "secondary";
}

function TrophyShelf({
  scores,
  attempts,
}: {
  scores: Record<string, number>;
  attempts: Array<{
    levelId: string;
    passed: boolean;
    hintsUsed: number;
    elapsedMs: number;
    score: number;
  }>;
}) {
  const scoreValues = Object.values(scores);
  const goldOrBetter = scoreValues.filter(
    (score) =>
      getGradeTier(score, true) === "gold" || getGradeTier(score, true) === "platinum",
  ).length;
  const platinum = scoreValues.filter(
    (score) => getGradeTier(score, true) === "platinum",
  ).length;
  const noHintLevels = new Set(
    attempts
      .filter((attempt) => attempt.passed && attempt.hintsUsed === 0)
      .map((attempt) => attempt.levelId),
  );
  const rapidDispatchLevels = new Set(
    attempts
      .filter(
        (attempt) => attempt.passed && attempt.score >= 85 && attempt.elapsedMs <= 90_000,
      )
      .map((attempt) => attempt.levelId),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Medal className="h-4 w-4 text-primary" aria-hidden="true" />
          Trophy Shelf
        </CardTitle>
        <CardDescription>Best local runs and replay goals</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <TrophyRow
          icon={Award}
          label="Gold+ contracts"
          value={goldOrBetter}
          detail="Reach 90+ score"
          progress={Math.round((goldOrBetter / levels.length) * 100)}
        />
        <TrophyRow
          icon={Sparkles}
          label="Platinum clears"
          value={platinum}
          detail="Near-perfect operator work"
          progress={Math.round((platinum / levels.length) * 100)}
        />
        <TrophyRow
          icon={CheckCircle2}
          label="No-hint clears"
          value={noHintLevels.size}
          detail="Solve without hints"
          progress={Math.round((noHintLevels.size / levels.length) * 100)}
        />
        <TrophyRow
          icon={TimerReset}
          label="Rapid dispatches"
          value={rapidDispatchLevels.size}
          detail="Strong run under 90 seconds"
          progress={Math.round((rapidDispatchLevels.size / levels.length) * 100)}
        />
      </CardContent>
    </Card>
  );
}

function TrophyRow({
  icon: Icon,
  label,
  value,
  detail,
  progress,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: number;
  detail: string;
  progress: number;
}) {
  return (
    <div className="rounded-md border border-border p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Icon className="h-4 w-4 text-primary" aria-hidden={true} />
          {label}
        </div>
        <span className="font-mono text-sm">{value}</span>
      </div>
      <Progress className="mt-3" value={progress} aria-label={`${label} progress`} />
      <div className="mt-2 text-xs text-muted-foreground">{detail}</div>
    </div>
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
