import Dexie, { type Table } from "dexie";
import type {
  AttemptRecord,
  GameSave,
  PlayerProgression,
  SettingsState,
} from "@/lib/game/types";

export interface SnapshotRecord {
  id: string;
  levelId: string;
  profileId: string;
  payload: unknown;
  createdAt: string;
}

export interface DbTycoonTables {
  progress: Table<GameSave, string>;
  attempts: Table<AttemptRecord, string>;
  settings: Table<SettingsState & { profileId: string }, string>;
  snapshots: Table<SnapshotRecord, string>;
}

export class DbTycoonDatabase extends Dexie implements DbTycoonTables {
  progress!: Table<GameSave, string>;
  attempts!: Table<AttemptRecord, string>;
  settings!: Table<SettingsState & { profileId: string }, string>;
  snapshots!: Table<SnapshotRecord, string>;

  constructor() {
    super("db-tycoon");
    this.version(1).stores({
      progress: "profileId, updatedAt",
      attempts: "id, levelId, taskId, createdAt",
      settings: "profileId",
      snapshots: "id, levelId, profileId, createdAt",
    });
  }
}

export const PROFILE_ID = "local-profile";

export function createDefaultSettings(): SettingsState {
  return {
    theme: "system",
    reducedMotion: false,
    sqlAutoRun: false,
  };
}

export function createDefaultProgression(): PlayerProgression {
  return {
    credits: 0,
    reputation: 0,
    insightShards: 0,
    earnedBadges: {},
    rewardLedger: [],
  };
}

export function createDefaultSave(): GameSave {
  return {
    profileId: PROFILE_ID,
    unlockedLevels: ["level-001"],
    completedLevelIds: [],
    scores: {},
    progression: createDefaultProgression(),
    purchasedOfficeUpgradeIds: [],
    attempts: [],
    settings: createDefaultSettings(),
    updatedAt: new Date().toISOString(),
  };
}

export const db = typeof window === "undefined" ? undefined : new DbTycoonDatabase();

export async function loadSave() {
  if (!db) {
    return createDefaultSave();
  }

  const existing = await db.progress.get(PROFILE_ID);
  if (existing) {
    const attempts = await db.attempts.where("levelId").aboveOrEqual("").toArray();
    return {
      ...normalizeSave(existing),
      attempts: attempts.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    };
  }

  const fresh = createDefaultSave();
  await db.progress.put(fresh);
  await db.settings.put({ profileId: PROFILE_ID, ...fresh.settings });
  return fresh;
}

function normalizeSave(save: GameSave): GameSave {
  const defaultProgression = createDefaultProgression();
  return {
    ...save,
    settings: {
      ...createDefaultSettings(),
      ...save.settings,
    },
    progression: {
      ...defaultProgression,
      ...save.progression,
      earnedBadges: save.progression?.earnedBadges ?? defaultProgression.earnedBadges,
      rewardLedger: save.progression?.rewardLedger ?? defaultProgression.rewardLedger,
    },
    purchasedOfficeUpgradeIds: save.purchasedOfficeUpgradeIds ?? [],
  };
}

export async function persistSave(save: GameSave) {
  if (!db) {
    return;
  }
  await db.transaction("rw", db.progress, db.settings, async () => {
    await db.progress.put({ ...save, updatedAt: new Date().toISOString() });
    await db.settings.put({ profileId: PROFILE_ID, ...save.settings });
  });
}

export async function persistAttempt(attempt: AttemptRecord) {
  if (!db) {
    return;
  }
  await db.attempts.put(attempt);
}

export async function resetLocalData() {
  if (!db) {
    return createDefaultSave();
  }
  await db.transaction(
    "rw",
    db.progress,
    db.attempts,
    db.settings,
    db.snapshots,
    async () => {
      await db.progress.clear();
      await db.attempts.clear();
      await db.settings.clear();
      await db.snapshots.clear();
    },
  );
  const fresh = createDefaultSave();
  await persistSave(fresh);
  return fresh;
}
