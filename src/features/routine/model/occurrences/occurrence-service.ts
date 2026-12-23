import { db } from "@/shared/db/db-client";
import { createId } from "@/shared/utils/create-id";
import type { ClockTime } from "@/shared/utils/date-time";

import { occurrenceActions, type AnyOccurrence, type NewTiming } from "./occurrence-actions";
import { occurrenceAdapter } from "./occurrence-adapter";
import { occurrenceRepository } from "./occurrence-repository";
import { occurrenceRules } from "./occurrence-rules";
import type { EditFields, Occurrence, PostponeFields } from "./occurrence-types";

import { activityAdapter } from "../activities/activity-adapter";
import { activityRepository } from "../activities/activity-repository";
import type { Activity, ActivityParams } from "../activities/activity-types";
import { scheduleRules } from "../schedule/schedule-rules";
import { settingsRepository } from "../settings/settings-repository";
import { settingsRules } from "../settings/settings-rules";
import { settingsService } from "../settings/settings-service";
import type { AppDay } from "../settings/settings-types";

type ListByDayParams = {
  day: AppDay;
};

type ListBetweenParams = {
  first: AppDay;
  last: AppDay;
};

type ListDoneEarlyOnParams = {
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

type DoneEarlyParams = DayOccurrenceParams & {
  now: Date;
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

type EditThisParams = DayOccurrenceParams & {
  now: Date;
  timing: NewTiming;
};

type UndoEditThisParams = {
  occurrence: Occurrence;
  previous: EditFields;
  now: Date;
};

type RescheduleOccurrenceParams = DayOccurrenceParams & {
  now: Date;
  toDay: AppDay;
  timing: NewTiming;
};

type UndoRescheduleParams = {
  origin: Occurrence;
  moved: Occurrence;
  now: Date;
};

type UndoResolvedParams = {
  occurrence: Occurrence;
  now: Date;
};

type CorrectPastDayParams = {
  occurrence: Occurrence;
  now: Date;
} & ({ result: "done"; doneTime: ClockTime } | { result: "skipped" });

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
  const rows = await occurrenceRepository.findShownOnDay({ day });
  return rows.map(occurrenceAdapter.toOccurrence);
};

const listBetween = async (params: ListBetweenParams) => {
  const rows = await occurrenceRepository.findShownBetween(params);
  return rows.map(occurrenceAdapter.toOccurrence);
};

const listByActivity = async ({ activityId }: ActivityParams) => {
  const rows = await occurrenceRepository.findByActivity({ activityId });
  return rows.map(occurrenceAdapter.toOccurrence);
};

const listDoneEarlyOn = async ({ day }: ListDoneEarlyOnParams) => {
  const { dayEnd } = settingsRules.clockOn({ ...(await settingsService.get()), day });
  const rows = await occurrenceRepository.findDoneEarlyAfter({ day });

  return occurrenceRules.occurrencesDoneEarlyOn({ occurrences: rows.map(occurrenceAdapter.toOccurrence), day, dayEnd });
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

const doneEarly = async ({ now, ...params }: DoneEarlyParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await currentOf(params);
  const result = occurrenceActions.doneEarly({
    occurrence: current,
    activity: params.activity,
    timezone: deviceTimezone(),
    now,
    dayEnd,
  });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const backToPending = async ({ occurrence, now }: UndoResolvedParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await readCurrent({ occurrence });
  const result = occurrenceActions.backToPending({ occurrence: current, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const backToNotDone = async ({ occurrence, now }: UndoResolvedParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await readCurrent({ occurrence });
  const result = occurrenceActions.backToNotDone({ occurrence: current, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const correctPastDay = async (params: CorrectPastDayParams) => {
  const settings = await settingsService.get();
  const current = await readCurrent(params);
  const { day } = current;
  const { dayEnd: doneDayEnd } = settingsRules.clockOn({ ...settings, day });
  const clock = { occurrence: current, timezone: deviceTimezone(), now: params.now, dayEnd: settings.dayEnd };
  const result =
    params.result === "done"
      ? occurrenceActions.correctPastDay({
          ...clock,
          result: "done",
          doneAt: scheduleRules.momentOf({ day, time: params.doneTime, dayEnd: doneDayEnd }),
          doneDayEnd,
        })
      : occurrenceActions.correctPastDay({ ...clock, result: "skipped" });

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

const editThis = async ({ now, timing, ...params }: EditThisParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await currentOf(params);
  const result = occurrenceActions.editThis({ occurrence: current, timing, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const undoEditThis = async ({ occurrence, previous, now }: UndoEditThisParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await readCurrent({ occurrence });
  const editedAt = occurrence.timeEditedAt ?? "";
  const result = occurrenceActions.undoEditThis({ occurrence: current, previous, editedAt, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  return save({ occurrence: result.occurrence });
};

const reschedule = async ({ now, toDay, timing, ...params }: RescheduleOccurrenceParams) => {
  const { dayEnd } = await settingsService.get();
  const current = await currentOf(params);
  const isNew = !("id" in current);
  const occurrence = "id" in current ? current : { ...current, id: createId() };
  const toDayRows = await occurrenceRepository.findByDay({ day: toDay });
  const result = occurrenceActions.reschedule({
    occurrence,
    activity: params.activity,
    toDay,
    timing,
    toDayOccurrences: toDayRows.map(occurrenceAdapter.toOccurrence),
    now,
    dayEnd,
  });

  if (!result.ok) throw new Error(result.reason);

  const origin = occurrenceAdapter.toOccurrenceRow(result.origin);
  const moved = { ...result.moved, id: createId() };

  db.transaction((tx) => {
    if (isNew) occurrenceRepository.insertInTransaction({ row: origin, tx });
    else occurrenceRepository.updateInTransaction({ row: origin, tx });
    occurrenceRepository.insertInTransaction({ row: occurrenceAdapter.toOccurrenceRow(moved), tx });
  });

  return { origin: result.origin, moved };
};

const undoReschedule = async ({ origin, moved, now }: UndoRescheduleParams) => {
  const { dayEnd } = await settingsService.get();
  const currentOrigin = await readCurrent({ occurrence: origin });
  const currentMoved = await readCurrent({ occurrence: moved });
  const result = occurrenceActions.undoReschedule({ origin: currentOrigin, moved: currentMoved, now, dayEnd });

  if (!result.ok) throw new Error(result.reason);

  db.transaction((tx) => {
    occurrenceRepository.updateInTransaction({ row: occurrenceAdapter.toOccurrenceRow(result.occurrence), tx });
    occurrenceRepository.removeInTransaction({ id: moved.id, tx });
  });

  return result.occurrence;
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
  listBetween,
  listByActivity,
  listDoneEarlyOn,
  confirm,
  doneEarly,
  skip,
  postpone,
  undoPostpone,
  editThis,
  undoEditThis,
  reschedule,
  undoReschedule,
  backToPending,
  backToNotDone,
  correctPastDay,
  writePastDays,
};
