import { sideContracts, type SideContract } from "./contracts";

export interface DailyDispatch {
  dateKey: string;
  dayIndex: number;
  contract: SideContract;
}

const MS_PER_DAY = 86_400_000;

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDailyDispatch(
  date = new Date(),
  contracts: SideContract[] = sideContracts,
): DailyDispatch {
  if (contracts.length === 0) {
    throw new Error("Daily Dispatch requires at least one side contract.");
  }

  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayIndex = Math.floor(localMidnight.getTime() / MS_PER_DAY);
  const contract = contracts[positiveModulo(dayIndex, contracts.length)];

  return {
    dateKey: getLocalDateKey(date),
    dayIndex,
    contract,
  };
}

export function isDailyDispatchComplete(input: {
  attempts: Array<{ contractId?: string; passed: boolean; createdAt: string }>;
  dispatch: DailyDispatch;
}) {
  return input.attempts.some((attempt) => {
    if (attempt.contractId !== input.dispatch.contract.id || !attempt.passed) {
      return false;
    }
    return getLocalDateKey(new Date(attempt.createdAt)) === input.dispatch.dateKey;
  });
}

function positiveModulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}
