import { db } from "@/shared/db/db-client";
import { createId } from "@/shared/utils/create-id";

import { activityAdapter } from "./activity-adapter";
import { activityRepository } from "./activity-repository";
import { activityRules, type MovePastEnd } from "./activity-rules";
import type { Activity, NewActivityParams } from "./activity-types";

import { activityChangeAdapter } from "../activity-changes/activity-change-adapter";
import { activityChangeRepository } from "../activity-changes/activity-change-repository";
import { activityChangeRules } from "../activity-changes/activity-change-rules";
import { occurrenceAdapter } from "../occurrences/occurrence-adapter";
import { occurrenceRepository } from "../occurrences/occurrence-repository";
import { occurrenceRules } from "../occurrences/occurrence-rules";
import { occurrenceService } from "../occurrences/occurrence-service";
import { settingsService } from "../settings/settings-service";

type ActivityParams = {
  activity: Activity;
};

type ActivityAtParams = ActivityParams & {
  now: Date;
};

type EditParams = ActivityAtParams & {
  changes: NewActivityParams;
};

type MoveToCategoryParams = {
  activityIds: string[];
  categoryId: string | null;
};

type UndoEndParams = ActivityParams & {
  moves: MovePastEnd[];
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
  const result = activityRules.checkEnd({ activity: current, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  const moves = activityRules.movesAfterEnd(result.activity, await occurrencesOf({ activity }));

  db.transaction((tx) => {
    activityRepository.updateInTransaction({ row: activityAdapter.toActivityRow(result.activity), tx });
    moves.forEach(({ origin, moved }) => {
      occurrenceRepository.updateInTransaction({ row: occurrenceAdapter.toOccurrenceRow({ ...origin, status: "pending" }), tx });
      occurrenceRepository.removeInTransaction({ id: moved.id, tx });
    });
  });

  return { activity: result.activity, moves };
};

const edit = async ({ activity, changes, now }: EditParams) => {
  await occurrenceService.writePastDays({ now });

  const { dayEnd, periodStarts } = await settingsService.get();
  const current = await readCurrent({ activity });
  const occurrences = await occurrencesOf({ activity });
  const result = activityRules.checkEdit({ activity: current, occurrences, now, dayEnd, periodStarts, changes });

  if (!result.ok) throw new Error(result.reason);

  const todayRows = occurrenceRules
    .todayToWriteBeforeChange({ activities: [current], occurrences, now, dayEnd, periodStarts })
    .map((occurrence) => occurrenceAdapter.toOccurrenceRow({ ...occurrence, id: createId() }));
  const fromDay = occurrenceRules.changeFromDay({ activity: current, occurrences, now, dayEnd, periodStarts });
  const changeRows = activityChangeRules
    .factChanges({ before: current, after: result.activity })
    .map((change) =>
      activityChangeAdapter.toActivityChangeRow({ ...change, id: createId(), activityId: current.id, fromDay, changedAt: now.toISOString() }),
    );

  db.transaction((tx) => {
    occurrenceRepository.insertMany({ rows: todayRows, tx });
    activityRepository.updateInTransaction({ row: activityAdapter.toActivityRow(result.activity), tx });
    activityChangeRepository.insertMany({ rows: changeRows, tx });
  });

  return result.activity;
};

const undoEnd = async ({ activity, moves }: UndoEndParams) => {
  const current = await readCurrent({ activity });

  if (current.endedOn !== activity.endedOn) throw new Error("notLastEnd");

  const reopened = { ...current, endedOn: null };

  db.transaction((tx) => {
    activityRepository.updateInTransaction({ row: activityAdapter.toActivityRow(reopened), tx });
    moves.forEach(({ origin, moved }) => {
      occurrenceRepository.updateInTransaction({ row: occurrenceAdapter.toOccurrenceRow(origin), tx });
      occurrenceRepository.insertInTransaction({ row: occurrenceAdapter.toOccurrenceRow(moved), tx });
    });
  });

  return reopened;
};

const moveToCategory = async ({ activityIds, categoryId }: MoveToCategoryParams) => {
  await activityRepository.setCategory({ ids: activityIds, categoryId });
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
  edit,
  end,
  undoEnd,
  moveToCategory,
  recordCount,
  remove,
};
