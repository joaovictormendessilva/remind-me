import { backupApp, backupVersion } from "./backup-constants";
import type { Backup, BackupData, PickBackupResult } from "./backup-types";

type ToBackupParams = {
  data: BackupData;
  now: Date;
};

const toBackup = ({ data, now }: ToBackupParams): Backup => ({
  app: backupApp,
  version: backupVersion,
  createdAt: now.toISOString(),
  data,
});

const toBackupText = (backup: Backup): string => JSON.stringify(backup, null, 2);

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const isDateText = (value: unknown) => typeof value === "string" && !Number.isNaN(Date.parse(value));

const hasEveryTable = (data: unknown) =>
  isRecord(data) && [data.categories, data.activities, data.occurrences, data.activityChanges, data.settings].every(Array.isArray);

const toPickBackupResult = (text: string): PickBackupResult => {
  const content = parseJson(text);

  if (!isRecord(content) || content.app !== backupApp || typeof content.version !== "number") return { kind: "notCopy" };
  if (content.version > backupVersion) return { kind: "newerVersion" };
  if (!isDateText(content.createdAt) || !hasEveryTable(content.data)) return { kind: "notCopy" };

  return { kind: "ready", backup: content as Backup };
};

export const backupAdapter = {
  toBackup,
  toBackupText,
  toPickBackupResult,
};
