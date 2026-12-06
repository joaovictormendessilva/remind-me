import { db } from "@/shared/db/db-client";
import { createId } from "@/shared/utils/create-id";

import { occurrenceAdapter } from "./occurrence-adapter";
import { occurrenceRepository } from "./occurrence-repository";
import { occurrenceRules } from "./occurrence-rules";
import { activityAdapter } from "../activities/activity-adapter";
import { activityRepository } from "../activities/activity-repository";
import { settingsAdapter } from "../settings/settings-adapter";
import { settingsRepository } from "../settings/settings-repository";
import type { AppDay } from "../settings/settings-types";

type ListByDayParams = {
  day: AppDay;
};

type WritePastDaysParams = {
  now: Date;
};

const listByDay = async ({ day }: ListByDayParams) => {
  const rows = await occurrenceRepository.findByDay({ day });
  return rows.map(occurrenceAdapter.toOccurrence);
};

const writePastDays = async ({ now }: WritePastDaysParams) => {
  const settingRows = await settingsRepository.findAll();
  const { dayEnd } = settingsAdapter.toSettings(settingRows);
  const frozenUntil = settingsAdapter.toFrozenUntil(settingRows);
  const activityRows = await activityRepository.findAll();
  const occurrenceRows = frozenUntil === null ? [] : await occurrenceRepository.findAfter({ day: frozenUntil });

  const result = occurrenceRules.pastDaysToWrite({
    activities: activityRows.map(activityAdapter.toActivity),
    occurrences: occurrenceRows.map(occurrenceAdapter.toOccurrence),
    frozenUntil,
    now,
    dayEnd,
  });

  if (result.frozenUntil === frozenUntil) return;

  const rows = result.newOccurrences.map((occurrence) => occurrenceAdapter.toOccurrenceRow({ ...occurrence, id: createId() }));

  db.transaction((tx) => {
    occurrenceRepository.insertMany({ rows, tx });
    occurrenceRepository.markNotDone({ ids: result.notDoneIds, tx });
    settingsRepository.saveFrozenUntil({ day: result.frozenUntil, tx });
  });
};

export const occurrenceService = {
  listByDay,
  writePastDays,
};
