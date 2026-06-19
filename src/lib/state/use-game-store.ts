"use client";

import { create } from "zustand";
import { getUnlockedLevelIds } from "@/lib/game/levels";
import type { AttemptRecord, GameSave, SchemaModel, SettingsState } from "@/lib/game/types";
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
    options?: { completeLevel?: boolean },
  ) => Promise<void>;
  updateWorkspace: (workspace: { levelId: string; sql: string; schema: SchemaModel }) => Promise<void>;
  updateSettings: (settings: Partial<SettingsState>) => Promise<void>;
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
    const completedLevelIds =
      attempt.passed && options?.completeLevel
        ? Array.from(new Set([...current.completedLevelIds, attempt.levelId]))
        : current.completedLevelIds;
    const scores = {
      ...current.scores,
      [attempt.levelId]: Math.max(current.scores[attempt.levelId] ?? 0, attempt.score),
    };
    const nextSave: GameSave = {
      ...current,
      completedLevelIds,
      unlockedLevels: getUnlockedLevelIds(completedLevelIds),
      scores,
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
  resetProgress: async () => {
    const fresh = await resetLocalData();
    set({ save: fresh, hydrated: true });
  },
}));
