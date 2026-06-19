import { Coins, Gauge, HardDrive, ShieldCheck } from "lucide-react";
import type { GradeResult } from "@/lib/game/types";
import { Card, CardContent } from "@/components/ui/card";

const metrics = [
  { key: "trust", label: "Trust", icon: ShieldCheck },
  { key: "latency", label: "Latency", icon: Gauge },
  { key: "storageCost", label: "Storage", icon: HardDrive },
  { key: "budget", label: "Budget", icon: Coins },
] as const;

export function MetricsHud({ grade }: { grade?: GradeResult }) {
  const values = {
    trust: grade?.trust ?? 72,
    latency: grade?.latency ?? 68,
    storageCost: grade?.storageCost ?? 50,
    budget: grade?.budget ?? 80,
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        const value = values[metric.key];
        return (
          <Card key={metric.key}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                  {metric.label}
                </div>
                <span className="font-mono text-sm">{value}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="metric-bar h-full rounded-full"
                  style={{ width: `${Math.max(8, Math.min(100, value))}%` }}
                />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
