import { db } from "@/shared/db/db-client";
import { addDays } from "@/shared/utils/date-time";

import { seedScenarios } from "./seed-scenarios";

import { activityAdapter } from "../activities/activity-adapter";
import { activityRepository } from "../activities/activity-repository";
import { categoryRepository } from "../categories/category-repository";
import { occurrenceAdapter } from "../occurrences/occurrence-adapter";
import { occurrenceRepository } from "../occurrences/occurrence-repository";
import { scheduleRules } from "../schedule/schedule-rules";
import { settingsRepository } from "../settings/settings-repository";
import { settingsService } from "../settings/settings-service";

type RunParams = {
  now: Date;
};

const run = async ({ now }: RunParams) => {
  const { dayEnd } = await settingsService.get();
  const categories = await categoryRepository.findAll();
  const scenarios = seedScenarios({ now, dayEnd, categoryIds: categories.map(({ id }) => id) });
  const yesterday = addDays(scheduleRules.toAppDay({ moment: now, dayEnd }), -1);

  db.transaction((tx) => {
    occurrenceRepository.removeAll({ tx });
    activityRepository.removeAll({ tx });
    activityRepository.insertMany({ rows: scenarios.map(({ activity }) => activityAdapter.toActivityRow(activity)), tx });
    occurrenceRepository.insertMany({
      rows: scenarios.flatMap(({ occurrences }) => occurrences).map(occurrenceAdapter.toOccurrenceRow),
      tx,
    });
    settingsRepository.saveFrozenUntil({ day: yesterday, tx });
  });

  return scenarios;
};

export const seedService = {
  run,
};
