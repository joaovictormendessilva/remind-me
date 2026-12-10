import { db } from "@/shared/db/db-client";
import { createId } from "@/shared/utils/create-id";

import { activityAdapter } from "./activity-adapter";
import { activityRepository } from "./activity-repository";
import { activityRules } from "./activity-rules";
import type { Activity, NewActivityParams } from "./activity-types";
import { occurrenceAdapter } from "../occurrences/occurrence-adapter";
import { occurrenceRepository } from "../occurrences/occurrence-repository";
import { settingsService } from "../settings/settings-service";

type ActivityParams = {
  activity: Activity;
};

type ActivityAtParams = ActivityParams & {
  now: Date;
};

const list = async () => {
  const rows = await activityRepository.findAll();
  return rows.map(activityAdapter.toActivity);
};

const create = async (params: NewActivityParams) => {
  const activity = { ...params, id: createId(), createdAt: new Date().toISOString(), endedOn: null };
  await activityRepository.insert(activityAdapter.toActivityRow(activity));
  return activity;
};

const readCurrent = async ({ activity }: ActivityParams) => {
  const row = await activityRepository.findById({ id: activity.id });

  if (!row) throw new Error("notFound");

  return activityAdapter.toActivity(row);
};

const occurrencesOf = async ({ activity }: ActivityParams) => {
  const rows = await occurrenceRepository.findByActivity({ activityId: activity.id });
  return rows.map(occurrenceAdapter.toOccurrence);
};

const end = async ({ activity, now }: ActivityAtParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await readCurrent({ activity });
  const result = activityRules.end({ activity: current, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  await activityRepository.update(activityAdapter.toActivityRow(result.activity));

  return result.activity;
};

const undoEnd = async ({ activity }: ActivityParams) => {
  const current = await readCurrent({ activity });

  if (current.endedOn !== activity.endedOn) throw new Error("notLastEnd");

  const reopened = { ...current, endedOn: null };
  await activityRepository.update(activityAdapter.toActivityRow(reopened));

  return reopened;
};

const recordCount = async ({ activity }: ActivityParams) =>
  activityRules.recordCount(activity, await occurrencesOf({ activity }));

const remove = async ({ activity, now }: ActivityAtParams) => {
  const { dayEnd, periodStarts } = await settingsService.get();
  const current = await readCurrent({ activity });
  const occurrences = await occurrencesOf({ activity });

  if (!activityRules.actionsFor({ activity: current, occurrences, now, dayEnd, periodStarts }).includes("delete")) {
    throw new Error("notDeletable");
  }

  db.transaction((tx) => {
    occurrenceRepository.removeByActivity({ activityId: current.id, tx });
    activityRepository.remove({ id: current.id, tx });
  });

  return current;
};

export const activityService = {
  list,
  create,
  end,
  undoEnd,
  recordCount,
  remove,
};
