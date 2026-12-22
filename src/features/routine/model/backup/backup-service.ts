import { calendarDateOf } from "@/shared/utils/date-time";

import { backupAdapter } from "./backup-adapter";
import { backupApi } from "./backup-api";
import type { SaveBackupParams } from "./backup-types";

import { activityRepository } from "../activities/activity-repository";
import { activityChangeRepository } from "../activity-changes/activity-change-repository";
import { categoryRepository } from "../categories/category-repository";
import { occurrenceRepository } from "../occurrences/occurrence-repository";
import { settingsRepository } from "../settings/settings-repository";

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

export const backupService = {
  save,
};
