import { backupApp, backupVersion } from "./backup-constants";
import type { Backup, BackupData } from "./backup-types";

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

export const backupAdapter = {
  toBackup,
  toBackupText,
};
