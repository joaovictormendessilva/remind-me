import { db } from "@/shared/db/db-client";
import { calendarDateOf } from "@/shared/utils/date-time";

import { backupAdapter } from "./backup-adapter";
import { backupApi } from "./backup-api";
import { maxBackupBytes } from "./backup-constants";
import type { PickBackupResult, RestoreBackupParams, SaveBackupParams } from "./backup-types";

import { activityRepository } from "../activities/activity-repository";
import { activityChangeRepository } from "../activity-changes/activity-change-repository";
import { categoryRepository } from "../categories/category-repository";
import { occurrenceRepository } from "../occurrences/occurrence-repository";
import { occurrenceService } from "../occurrences/occurrence-service";
import { settingsRepository } from "../settings/settings-repository";
import { settingsService } from "../settings/settings-service";

const save = async ({ now }: SaveBackupParams) => {
  const [categories, activities, occurrences, activityChanges, settings] = await Promise.all([
    categoryRepository.findAll(),
    activityRepository.findAll(),
    occurrenceRepository.findAll(),
    activityChangeRepository.findAll(),
    settingsRepository.findAll(),
  ]);
  const backup = backupAdapter.toBackup({ data: { categories, activities, occurrences, activityChanges, settings }, now });
  const uri = backupApi.writeFile({ name: `Diem ${calendarDateOf(now)}.json`, text: backupAdapter.toBackupText(backup) });

  await backupApi.shareFile({ uri });
};

const pick = async (): Promise<PickBackupResult> => {
  const file = await backupApi.pickFile();

  if (!file) return { kind: "canceled" };
  if (file.size > maxBackupBytes) return { kind: "notCopy" };

  return backupAdapter.toPickBackupResult(await file.text());
};

const restore = async ({ backup, now }: RestoreBackupParams) => {
  const { categories, activities, occurrences, activityChanges, settings } = backup.data;

  db.transaction((tx) => {
    occurrenceRepository.waitForLinks({ tx });
    occurrenceRepository.removeAll({ tx });
    activityRepository.removeAll({ tx });
    categoryRepository.removeAll({ tx });
    settingsRepository.removeAll({ tx });

    categoryRepository.insertManyInTransaction({ rows: categories, tx });
    activityRepository.insertMany({ rows: activities, tx });
    occurrenceRepository.insertMany({ rows: occurrences, tx });
    activityChangeRepository.insertMany({ rows: activityChanges, tx });
    settingsRepository.insertMany({ rows: settings, tx });
  });

  await occurrenceService.writePastDays({ now }).catch((error: Error) => console.warn("write past days", error));
  await settingsService
    .applyTheme()
    .then(settingsService.applyLanguage)
    .catch((error: Error) => console.warn("apply settings", error));
};

export const backupService = {
  save,
  pick,
  restore,
};
