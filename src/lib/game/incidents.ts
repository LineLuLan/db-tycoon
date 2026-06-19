import { sideContracts, type SideContract } from "./contracts";
import { getLocalDateKey } from "./dispatch";

export type WeeklyIncidentSeverity = "watch" | "elevated" | "critical";

export interface WeeklyIncidentNarrative {
  id: string;
  title: string;
  brief: string;
  severity: WeeklyIncidentSeverity;
}

export interface WeeklyIncident {
  weekKey: string;
  incidentCode: string;
  severity: WeeklyIncidentSeverity;
  title: string;
  brief: string;
  responseWindowLabel: string;
  contract: SideContract;
  narrative: WeeklyIncidentNarrative;
}

export const weeklyIncidentNarratives: WeeklyIncidentNarrative[] = [
  {
    id: "board-metric-freeze",
    title: "Board Metric Freeze",
    brief:
      "The weekly review is blocked until the data floor can replay a trusted report route.",
    severity: "elevated",
  },
  {
    id: "warehouse-delay",
    title: "Warehouse Delay",
    brief:
      "Ops needs one clean rerun before the simulated queue can leave the warehouse.",
    severity: "watch",
  },
  {
    id: "support-surge",
    title: "Support Surge",
    brief:
      "A support desk spike is testing whether the local operator can keep lookup paths clean.",
    severity: "critical",
  },
  {
    id: "launch-review",
    title: "Launch Review",
    brief:
      "Leadership wants proof that the current mission lane can survive a stricter replay.",
    severity: "elevated",
  },
];

export function getLocalWeekKey(date = new Date()) {
  return getLocalDateKey(getLocalWeekStart(date));
}

export function getWeeklyIncident(
  date = new Date(),
  contracts: SideContract[] = sideContracts,
): WeeklyIncident {
  if (contracts.length === 0) {
    throw new Error("Weekly Incident requires at least one side contract.");
  }

  const weekKey = getLocalWeekKey(date);
  const rotationSeed = hashKey(weekKey);
  const contract = contracts[positiveModulo(rotationSeed, contracts.length)];
  const narrative =
    weeklyIncidentNarratives[
      positiveModulo(rotationSeed + contract.baseLevelId.length, weeklyIncidentNarratives.length)
    ];

  return {
    weekKey,
    incidentCode: `INC-${weekKey.replaceAll("-", "")}-${String(rotationSeed % 1000).padStart(3, "0")}`,
    severity: narrative.severity,
    title: `${narrative.title}: ${contract.title}`,
    brief: `${narrative.brief} ${contract.brief}`,
    responseWindowLabel: `Week of ${weekKey}`,
    contract,
    narrative,
  };
}

export function isWeeklyIncidentComplete(input: {
  attempts: Array<{ contractId?: string; passed: boolean; createdAt: string }>;
  incident: WeeklyIncident;
}) {
  return input.attempts.some((attempt) => {
    if (attempt.contractId !== input.incident.contract.id || !attempt.passed) {
      return false;
    }
    return getLocalWeekKey(new Date(attempt.createdAt)) === input.incident.weekKey;
  });
}

function getLocalWeekStart(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = start.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + mondayOffset);
  return start;
}

function hashKey(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function positiveModulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}
