export type TaskKind = "schema" | "sql" | "index";

export type Difficulty = "intro" | "easy" | "medium" | "hard" | "boss";

export type Chapter =
  | "Data Apprentice"
  | "Schema Architect"
  | "Query Operator"
  | "Performance Tycoon";

export interface SchemaReference {
  table: string;
  column: string;
}

export interface SchemaColumn {
  id: string;
  name: string;
  type: "INTEGER" | "TEXT" | "REAL" | "NUMERIC" | "BOOLEAN" | "DATE";
  nullable?: boolean;
  isPrimaryKey?: boolean;
  isUnique?: boolean;
  references?: SchemaReference;
}

export interface SchemaTable {
  id: string;
  name: string;
  columns: SchemaColumn[];
}

export interface SchemaModel {
  tables: SchemaTable[];
}

export interface SchemaRequirement {
  requiredTables?: string[];
  requiredColumns?: Array<{ table: string; column: string; type?: SchemaColumn["type"] }>;
  requiredPrimaryKeys?: Array<{ table: string; column: string }>;
  requiredForeignKeys?: Array<{
    table: string;
    column: string;
    references: SchemaReference;
  }>;
  disallowRepeatingGroups?: boolean;
}

export interface SqlExpectation {
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
  ordered?: boolean;
}

export interface IndexRequirement {
  requiredIndexes: Array<{
    table: string;
    columns: string[];
    unique?: boolean;
  }>;
  maxCreatedIndexes?: number;
  expectedPlanFragments?: string[];
}

export interface BaseTask {
  id: string;
  kind: TaskKind;
  prompt: string;
  successText: string;
  failureFeedback: string;
}

export interface SchemaTask extends BaseTask {
  kind: "schema";
  schemaRequirement: SchemaRequirement;
}

export interface SqlTask extends BaseTask {
  kind: "sql";
  expectation: SqlExpectation;
}

export interface IndexTask extends BaseTask {
  kind: "index";
  expectation: SqlExpectation;
  indexRequirement: IndexRequirement;
}

export type GameTask = SchemaTask | SqlTask | IndexTask;

export interface LevelScoring {
  targetTrust: number;
  targetLatency: number;
  maxHintsForGold: number;
}

export interface Level {
  id: string;
  title: string;
  chapter: Chapter;
  order: number;
  difficulty: Difficulty;
  scenario: string;
  objectives: string[];
  brief: string;
  starterSchema: SchemaModel;
  seedSql: string;
  starterSql: string;
  tasks: GameTask[];
  hints: string[];
  scoring: LevelScoring;
}

export interface AttemptRecord {
  id: string;
  levelId: string;
  contractId?: string;
  taskId: string;
  kind: TaskKind;
  passed: boolean;
  score: number;
  feedback: string;
  createdAt: string;
  hintsUsed: number;
  elapsedMs: number;
}

export interface EarnedBadgeRecord {
  id: string;
  badgeId: string;
  label: string;
  description: string;
  levelId: string;
  earnedAt: string;
  sourceEventId: string;
}

export interface ProgressionLedgerEntry {
  id: string;
  levelId: string;
  attemptId: string;
  reason: "first-clear" | "score-improvement" | "badge-unlock";
  score: number;
  credits: number;
  reputation: number;
  insightShards: number;
  badges: EarnedBadgeRecord[];
  createdAt: string;
}

export interface PlayerProgression {
  credits: number;
  reputation: number;
  insightShards: number;
  earnedBadges: Record<string, EarnedBadgeRecord>;
  rewardLedger: ProgressionLedgerEntry[];
}

export interface SettingsState {
  theme: "system" | "light" | "dark";
  reducedMotion: boolean;
  sqlAutoRun: boolean;
}

export interface GameSave {
  profileId: string;
  unlockedLevels: string[];
  completedLevelIds: string[];
  scores: Record<string, number>;
  progression: PlayerProgression;
  purchasedOfficeUpgradeIds: string[];
  attempts: AttemptRecord[];
  currentWorkspace?: {
    levelId: string;
    sql: string;
    schema: SchemaModel;
  };
  settings: SettingsState;
  updatedAt: string;
}

export interface SqlRunResult {
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
  plan: string[];
  indexes: Array<{ name: string; table: string; sql: string | null }>;
  error?: string;
}

export interface GradeResult {
  passed: boolean;
  score: number;
  trust: number;
  latency: number;
  storageCost: number;
  budget: number;
  feedback: string;
  details: string[];
}
