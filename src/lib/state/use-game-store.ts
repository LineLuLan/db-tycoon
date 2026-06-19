"use client";

import { create } from "zustand";
import { getUnlockedLevelIds } from "@/lib/game/levels";
import { purchaseOfficeUpgrade } from "@/lib/game/office";
import {
  applyProgressionLedgerEntry,
  createProgressionLedgerEntry,
  type MissionRewardContext,
} from "@/lib/game/progression";
import type {
  AttemptRecord,
  GameSave,
  GradeResult,
  SchemaModel,
  SettingsState,
} from "@/lib/game/types";
import {
  createDefaultSave,
  loadSave,
  persistAttempt,
  persistSave,
  resetLocalData,
} from "@/lib/persistence/db";

interface GameStore {
  save: GameSave;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  recordAttempt: (
    attempt: Omit<AttemptRecord, "id" | "createdAt">,
    options?: {
      completeLevel?: boolean;
      grade?: GradeResult;
      rewardContext?: MissionRewardContext;
    },
  ) => Promise<void>;
  updateWorkspace: (workspace: {
    levelId: string;
    sql: string;
    schema: SchemaModel;
  }) => Promise<void>;
  updateSettings: (settings: Partial<SettingsState>) => Promise<void>;
  purchaseUpgrade: (upgradeId: string) => Promise<boolean>;
  resetProgress: () => Promise<void>;
}

export const useGameStore = create<GameStore>((set, get) => ({
  save: createDefaultSave(),
  hydrated: false,
  hydrate: async () => {
    const save = await loadSave();
    set({ save, hydrated: true });
  },
  recordAttempt: async (attemptInput, options) => {
    const attempt: AttemptRecord = {
      ...attemptInput,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const current = get().save;
    const completeLevel = attempt.passed && Boolean(options?.completeLevel);
    const completedLevelIds = completeLevel
      ? Array.from(new Set([...current.completedLevelIds, attempt.levelId]))
      : current.completedLevelIds;
    const scores = {
      ...current.scores,
      [attempt.levelId]: Math.max(current.scores[attempt.levelId] ?? 0, attempt.score),
    };
    const rewardContext = options?.rewardContext ?? {
      hintsUsed: attempt.hintsUsed,
      elapsedMs: attempt.elapsedMs,
      isFirstCompletion:
        completeLevel && !current.completedLevelIds.includes(attempt.levelId),
      previousBestScore: current.scores[attempt.levelId],
    };
    const canEarnRewards =
      completeLevel || current.completedLevelIds.includes(attempt.levelId);
    const rewardEntry =
      options?.grade && canEarnRewards
        ? createProgressionLedgerEntry({
            levelId: attempt.levelId,
            attemptId: attempt.id,
            grade: options.grade,
            context: rewardContext,
            createdAt: attempt.createdAt,
          })
        : undefined;
    const progression = applyProgressionLedgerEntry(current.progression, rewardEntry);
    const nextSave: GameSave = {
      ...current,
      completedLevelIds,
      unlockedLevels: getUnlockedLevelIds(completedLevelIds),
      scores,
      progression,
      attempts: [...current.attempts, attempt],
      updatedAt: new Date().toISOString(),
    };
    set({ save: nextSave });
    await persistAttempt(attempt);
    await persistSave(nextSave);
  },
  updateWorkspace: async (workspace) => {
    const nextSave = {
      ...get().save,
      currentWorkspace: workspace,
      updatedAt: new Date().toISOString(),
    };
    set({ save: nextSave });
    await persistSave(nextSave);
  },
  updateSettings: async (settings) => {
    const nextSave = {
      ...get().save,
      settings: {
        ...get().save.settings,
        ...settings,
      },
      updatedAt: new Date().toISOString(),
    };
    set({ save: nextSave });
    await persistSave(nextSave);
  },
  purchaseUpgrade: async (upgradeId) => {
    const current = get().save;
    const result = purchaseOfficeUpgrade({
      progression: current.progression,
      completedLevelCount: current.completedLevelIds.length,
      purchasedUpgradeIds: current.purchasedOfficeUpgradeIds,
      upgradeId,
    });

    if (!result.purchased) {
      return false;
    }

    const nextSave: GameSave = {
      ...current,
      progression: result.progression,
      purchasedOfficeUpgradeIds: [...current.purchasedOfficeUpgradeIds, upgradeId],
      updatedAt: new Date().toISOString(),
    };
    set({ save: nextSave });
    await persistSave(nextSave);
    return true;
  },
  resetProgress: async () => {
    const fresh = await resetLocalData();
    set({ save: fresh, hydrated: true });
  },
}));
