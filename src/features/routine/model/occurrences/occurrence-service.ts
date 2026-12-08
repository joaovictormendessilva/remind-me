import { db } from "@/shared/db/db-client";
import { createId } from "@/shared/utils/create-id";
import type { ClockTime } from "@/shared/utils/date-time";

import { occurrenceActions, type AnyOccurrence } from "./occurrence-actions";
import { occurrenceAdapter } from "./occurrence-adapter";
import { occurrenceRepository } from "./occurrence-repository";
import { occurrenceRules } from "./occurrence-rules";
import type { Occurrence, PostponeFields } from "./occurrence-types";
import { activityAdapter } from "../activities/activity-adapter";
import { activityRepository } from "../activities/activity-repository";
import type { Activity } from "../activities/activity-types";
import { scheduleRules } from "../schedule/schedule-rules";
import { settingsRepository } from "../settings/settings-repository";
import { settingsService } from "../settings/settings-service";
import type { AppDay } from "../settings/settings-types";

type ListByDayParams = {
  day: AppDay;
};

type WritePastDaysParams = {
  now: Date;
};

type DayOccurrenceParams = {
  activity: Activity;
  occurrence: Occurrence | null;
  day: AppDay;
};

type ConfirmOccurrenceParams = DayOccurrenceParams & {
  now: Date;
  doneTime?: ClockTime;
};

type SkipOccurrenceParams = DayOccurrenceParams & {
  now: Date;
};

type PostponeOccurrenceParams = DayOccurrenceParams & {
  now: Date;
  minutes: number;
};

type UndoPostponeParams = {
  occurrence: Occurrence;
  previous: PostponeFields;
  now: Date;
};

type BackToPendingParams = {
  occurrence: Occurrence;
  now: Date;
};

type ReadCurrentParams = {
  occurrence: Occurrence;
};

type SaveParams = {
  occurrence: AnyOccurrence;
};

const deviceTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

const readCurrent = async ({ occurrence }: ReadCurrentParams) => {
  const row = await occurrenceRepository.findById({ id: occurrence.id });

  if (!row) throw new Error("notFound");

  return occurrenceAdapter.toOccurrence(row);
};

const currentOf = async ({ activity, occurrence, day }: DayOccurrenceParams) =>
  occurrence ? readCurrent({ occurrence }) : occurrenceRules.toNewOccurrence(activity, day, "pending");

const save = async ({ occurrence }: SaveParams): Promise<Occurrence> => {
  if ("id" in occurrence) {
    await occurrenceRepository.update(occurrenceAdapter.toOccurrenceRow(occurrence));
    return occurrence;
  }

  const created = { ...occurrence, id: createId() };
  await occurrenceRepository.insert(occurrenceAdapter.toOccurrenceRow(created));

  return created;
};

const listByDay = async ({ day }: ListByDayParams) => {
  const rows = await occurrenceRepository.findByDay({ day });
  return rows.map(occurrenceAdapter.toOccurrence);
};

const confirm = async ({ now, doneTime, ...params }: ConfirmOccurrenceParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await currentOf(params);
  const doneAt = doneTime ? scheduleRules.momentOf({ day: params.day, time: doneTime, dayEnd }) : now;
  const result = occurrenceActions.confirm({
    occurrence: current,
    doneAt,
    timezone: deviceTimezone(),
    now,
    dayEnd,
  });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const backToPending = async ({ occurrence, now }: BackToPendingParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await readCurrent({ occurrence });
  const result = occurrenceActions.backToPending({ occurrence: current, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const skip = async ({ now, ...params }: SkipOccurrenceParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await currentOf(params);
  const result = occurrenceActions.skip({ occurrence: current, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const postpone = async ({ now, minutes, ...params }: PostponeOccurrenceParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await currentOf(params);
  const result = occurrenceActions.postpone({ occurrence: current, minutes, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const undoPostpone = async ({ occurrence, previous, now }: UndoPostponeParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await readCurrent({ occurrence });
  const result = occurrenceActions.undoPostpone({ occurrence: current, previous, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const writePastDays = async ({ now }: WritePastDaysParams) => {
  const { dayEnd } = await settingsService.get();
  const frozenUntil = await settingsService.getFrozenUntil();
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
  confirm,
  skip,
  postpone,
  undoPostpone,
  backToPending,
  writePastDays,
};
