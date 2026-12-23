import { db } from "@/shared/db/db-client";

import { dayPeriodsRules } from "./day-periods-rules";
import type { ChangeDayTimeParams } from "./day-periods-types";

import { occurrenceRepository } from "../occurrences/occurrence-repository";
import { occurrenceService } from "../occurrences/occurrence-service";
import { settingsAdapter } from "../settings/settings-adapter";
import { settingsRepository } from "../settings/settings-repository";
import { settingsService } from "../settings/settings-service";

type ChangeParams = Omit<ChangeDayTimeParams, "settings">;

const change = async ({ field, time, now }: ChangeParams) => {
  await occurrenceService.writePastDays({ now });

  const result = dayPeriodsRules.change({ settings: await settingsService.get(), field, time, now });

  if (!result.ok) throw new Error(result.reason);

  const { settings, movedAlerts, yesterday, reopenedDay } = result;

  db.transaction((tx) => {
    settingsRepository.saveInTransaction({ rows: settingsAdapter.toSettingRows(settings), tx });

    if (!reopenedDay) return;

    occurrenceRepository.reopenDay({ day: reopenedDay, tx });
    settingsRepository.saveFrozenUntil({ day: yesterday, tx });
  });

  await occurrenceService.writePastDays({ now }).catch((error: Error) => console.warn("write past days", error));

  return { movedAlerts, periodAlerts: settings.periodAlerts };
};

export const dayPeriodsService = {
  change,
};
