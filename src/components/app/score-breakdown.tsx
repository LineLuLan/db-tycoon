import { Award, Coins, Gem, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  buildScoreBreakdown,
  calculateMissionRewards,
  getGradeTier,
  getGradeTierDescription,
  getGradeTierLabel,
  type GradeTier,
  type MissionRewardContext,
} from "@/lib/game/progression";
import type { GradeResult, PlayerProgression } from "@/lib/game/types";
import { cn } from "@/lib/utils";

const tierStyles: Record<GradeTier, string> = {
  retry: "border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300",
  bronze: "border-orange-500/40 bg-orange-500/12 text-orange-700 dark:text-orange-300",
  silver: "border-slate-400/50 bg-slate-400/15 text-slate-700 dark:text-slate-200",
  gold: "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-200",
  platinum: "border-cyan-400/50 bg-cyan-400/15 text-cyan-800 dark:text-cyan-100",
};

interface ScoreBreakdownProps {
  grade: GradeResult;
  context: Pick<MissionRewardContext, "hintsUsed" | "elapsedMs">;
  className?: string;
}

interface MissionRewardsProps {
  grade: GradeResult;
  context: MissionRewardContext;
  mode?: "preview" | "earned";
  className?: string;
}

interface ProgressionWalletProps {
  progression: PlayerProgression;
  title?: string;
  description?: string;
  className?: string;
}

export function GradeTierBadge({
  tier,
  className,
}: {
  tier: GradeTier;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn(tierStyles[tier], className)}>
      {getGradeTierLabel(tier)}
    </Badge>
  );
}

export function ScoreBreakdown({ grade, context, className }: ScoreBreakdownProps) {
  const tier = getGradeTier(grade.score, grade.passed);
  const items = buildScoreBreakdown(grade, context);

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-sm font-medium">Operator Grade</div>
          <div className="mt-1 text-xs text-muted-foreground">
            {getGradeTierDescription(tier)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <GradeTierBadge tier={tier} />
          <span className="font-mono text-lg font-semibold">{grade.score}</span>
        </div>
      </div>
      <div className="grid gap-3">
        {items.map((item) => (
          <div key={item.key} className="grid gap-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium">{item.label}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {item.value}/{item.max}
              </span>
            </div>
            <Progress value={item.value} aria-label={`${item.label} score`} />
            <div className="text-xs leading-5 text-muted-foreground">{item.detail}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MissionRewards({
  grade,
  context,
  mode = "preview",
  className,
}: MissionRewardsProps) {
  const rewards = calculateMissionRewards(grade, context);

  if (!grade.passed) {
    return (
      <div
        className={cn(
          "rounded-md border border-dashed border-border p-3 text-sm",
          className,
        )}
      >
        <div className="font-medium">Reward Locked</div>
        <p className="mt-1 text-muted-foreground">
          Pass the contract to earn credits, reputation, and badges.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-medium">
            {mode === "earned" ? "Earned This Run" : "Reward Preview"}
          </div>
          <div className="text-xs text-muted-foreground">
            {mode === "earned"
              ? "First clears, best-score gains, and badge unlocks are saved locally."
              : "Eligible rewards are saved when the mission contract is complete."}
          </div>
        </div>
        <Badge variant="outline">Local</Badge>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <RewardMetric icon={Coins} label="Credits" value={rewards.credits} />
        <RewardMetric icon={Star} label="Reputation" value={rewards.reputation} />
        <RewardMetric icon={Gem} label="Insight" value={rewards.insightShards} />
      </div>
      <div className="rounded-md border border-border p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium">
          <Award className="h-4 w-4 text-primary" aria-hidden="true" />
          Badges
        </div>
        {rewards.badges.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Improve this run to unlock operator badges.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {rewards.badges.map((badge) => (
              <Badge key={badge.id} variant="secondary" title={badge.description}>
                {badge.label}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ProgressionWallet({
  progression,
  title = "Operator Wallet",
  description = "Persistent local progression",
  className,
}: ProgressionWalletProps) {
  return (
    <div className={cn("grid gap-3", className)}>
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="mt-1 text-xs text-muted-foreground">{description}</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <RewardMetric icon={Coins} label="Credits" value={progression.credits} />
        <RewardMetric icon={Star} label="Reputation" value={progression.reputation} />
        <RewardMetric icon={Gem} label="Insight" value={progression.insightShards} />
        <RewardMetric
          icon={Award}
          label="Badges"
          value={Object.keys(progression.earnedBadges).length}
        />
      </div>
    </div>
  );
}

function RewardMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: number;
}) {
  return (
    <div
      className="rounded-md border border-border bg-muted/35 p-3"
      role="group"
      aria-label={`${label}: ${value}`}
    >
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Icon className="h-4 w-4 text-primary" aria-hidden={true} />
        {label}
      </div>
      <div className="mt-2 font-mono text-lg font-semibold">{value}</div>
    </div>
  );
}
