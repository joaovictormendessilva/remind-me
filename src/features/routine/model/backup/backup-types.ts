import type { ActivityRow } from "../activities/activity-schema";
import type { ActivityChangeRow } from "../activity-changes/activity-change-schema";
import type { CategoryRow } from "../categories/category-schema";
import type { OccurrenceRow } from "../occurrences/occurrence-schema";
import type { SettingRow } from "../settings/settings-schema";

export type BackupData = {
  categories: CategoryRow[];
  activities: ActivityRow[];
  occurrences: OccurrenceRow[];
  activityChanges: ActivityChangeRow[];
  settings: SettingRow[];
};

export type Backup = {
  app: string;
  version: number;
  createdAt: string;
  data: BackupData;
};

export type PickBackupResult = { kind: "canceled" } | { kind: "notCopy" } | { kind: "newerVersion" } | { kind: "ready"; backup: Backup };

export type RestoreBackupParams = {
  backup: Backup;
  now: Date;
};

export type SaveBackupParams = {
  now: Date;
};
