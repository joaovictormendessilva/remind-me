import { addDays, clockTimeOf, minutesPerDay, wallClockOf, type ClockTime } from "@/shared/utils/date-time";

import type { EditFields, NewOccurrence, Occurrence, PostponeFields } from "./occurrence-types";

import type { ActivityTodayParams } from "../activities/activity-rules";
import type { Activity, ActivityTiming } from "../activities/activity-types";
import { scheduleRules, type DayEntry, type MomentOfParams } from "../schedule/schedule-rules";
import { periods } from "../settings/settings-constants";
import type { AppDay, Period, PeriodStarts } from "../settings/settings-types";

export type PastDaysParams = {
  activities: Activity[];
  occurrences: Occurrence[];
  frozenUntil: AppDay | null;
  now: Date;
  dayEnd: ClockTime;
};

export type PastDaysResult = {
  newOccurrences: NewOccurrence[];
  notDoneIds: string[];
  frozenUntil: AppDay;
};

export type EntryAction =
  | "doneNow"
  | "doneOnTime"
  | "doneAtTime"
  | "doneEarly"
  | "postpone"
  | "editThis"
  | "reschedule"
  | "skip"
  | "undo"
  | "goToMoved"
  | "undoReschedule";

export type ActionsForParams = {
  entry: DayEntry;
  day: AppDay;
  today: AppDay;
};

export type RecordedNoteParams = {
  occurrence: Occurrence;
  dayEnd: ClockTime;
};

export type RecordedNoteResult = { kind: "otherDay"; day: AppDay } | { kind: "later"; time: ClockTime } | null;

export type FirstDoneTimeParams = {
  timing: ActivityTiming;
  day: AppDay;
  now: Date;
  dayEnd: ClockTime;
  periodStarts: PeriodStarts;
};

export type IsFutureTimeParams = MomentOfParams & { now: Date };

export type PostponeTimeParams = {
  day: AppDay;
  time: ClockTime;
  minutes: number;
  now: Date;
  dayEnd: ClockTime;
};

export type EntryFieldsParams = {
  entry: DayEntry;
};

export type OccurrencesDoneEarlyOnParams = {
  occurrences: Occurrence[];
  day: AppDay;
  dayEnd: ClockTime;
};

export type TodayBeforeChangeParams = {
  activities: Activity[];
  occurrences: Occurrence[];
  now: Date;
  dayEnd: ClockTime;
  periodStarts: PeriodStarts;
};

const hasRow = (occurrences: Occurrence[], activityId: string, day: AppDay) =>
  occurrences.some((row) => row.activityId === activityId && row.originDay === day);

const toNewOccurrence = (activity: Activity, day: AppDay, status: NewOccurrence["status"]): NewOccurrence => {
  const plannedTime = activity.timing.kind === "time" ? activity.timing.time : null;
  const plannedPeriod = activity.timing.kind === "period" ? activity.timing.period : null;

  return {
    activityId: activity.id,
    originDay: day,
    day,
    plannedTime,
    plannedPeriod,
    plannedToleranceMinutes: activity.timing.kind === "time" ? activity.timing.toleranceMinutes : null,
    time: plannedTime,
    period: plannedPeriod,
    status,
    confirmedAt: null,
    confirmedTz: null,
    recordedAt: null,
    postponeCount: 0,
    rescheduledFromId: null,
    timeEditedAt: null,
    doneEarly: false,
  };
};

const daysBetween = (first: AppDay, last: AppDay) => {
  const days: AppDay[] = [];

  for (let day = first; day <= last; day = addDays(day, 1)) days.push(day);

  return days;
};

const pastDaysToWrite = ({ activities, occurrences, frozenUntil, now, dayEnd }: PastDaysParams): PastDaysResult => {
  const yesterday = addDays(scheduleRules.toAppDay({ moment: now, dayEnd }), -1);

  if (frozenUntil === null) return { newOccurrences: [], notDoneIds: [], frozenUntil: yesterday };
  if (frozenUntil >= yesterday) return { newOccurrences: [], notDoneIds: [], frozenUntil };

  const newOccurrences = daysBetween(addDays(frozenUntil, 1), yesterday).flatMap((day) =>
    activities
      .filter((activity) => scheduleRules.happensOn({ activity, day }) && !hasRow(occurrences, activity.id, day))
      .map((activity) => toNewOccurrence(activity, day, "notDone")),
  );
  const isAfterEnd = (occurrence: Occurrence) => {
    const activity = activities.find(({ id }) => id === occurrence.activityId);

    return activity !== undefined && scheduleRules.isAfterEnd({ activity, occurrence });
  };
  const notDoneIds = occurrences
    .filter((row) => row.status === "pending" && row.day <= yesterday && !isAfterEnd(row))
    .map(({ id }) => id);

  return { newOccurrences, notDoneIds, frozenUntil: yesterday };
};

const todayToWriteBeforeChange = ({ activities, occurrences, now, dayEnd, periodStarts }: TodayBeforeChangeParams) => {
  const today = scheduleRules.toAppDay({ moment: now, dayEnd });
  const nowMinute = scheduleRules.minuteOfDay({ moment: now, dayEnd });

  return activities
    .filter((activity) => scheduleRules.happensOn({ activity, day: today }) && !hasRow(occurrences, activity.id, today))
    .filter(({ timing }) => scheduleRules.startMinute({ timing, dayEnd, periodStarts }) <= nowMinute)
    .map((activity) => toNewOccurrence(activity, today, "pending"));
};

const changeFromDay = ({ activity, ...params }: ActivityTodayParams) => {
  const today = scheduleRules.toAppDay({ moment: params.now, dayEnd: params.dayEnd });
  const isTodayKept = hasRow(params.occurrences, activity.id, today) || todayToWriteBeforeChange({ ...params, activities: [activity] }).length > 0;

  return isTodayKept ? addDays(today, 1) : today;
};

const openActions: EntryAction[] = ["doneNow", "doneAtTime", "postpone", "editThis", "reschedule", "skip"];

const futureActions: EntryAction[] = ["doneEarly", "editThis", "reschedule", "skip"];

const nextPeriodOf = (period: Period) => periods[periods.indexOf(period) + 1] ?? null;

const canPostpone = (timing: ActivityTiming) => timing.kind === "time" || nextPeriodOf(timing.period) !== null;

const nextDayOf = (activity: Activity, after: AppDay) => {
  for (let day = addDays(after, 1), step = 0; step < 366; day = addDays(day, 1), step++) {
    if (scheduleRules.happensOn({ activity, day })) return day;
  }

  return null;
};

const dayActions = ({ entry, day, today }: ActionsForParams) => {
  if (day === today) {
    return canPostpone(entry.timing) ? openActions : openActions.filter((action) => action !== "postpone");
  }
  if (day === nextDayOf(entry.activity, today)) return futureActions;

  return futureActions.filter((action) => action !== "doneEarly");
};

const pastActions = ({ entry }: ActionsForParams): EntryAction[] => {
  if (entry.status !== "notDone" || !entry.occurrence) return [];

  return entry.timing.kind === "time" ? ["doneOnTime", "doneAtTime", "skip"] : ["doneAtTime", "skip"];
};

const pendingActions = (params: ActionsForParams) => {
  const actions = dayActions(params);
  const lastDay = scheduleRules.lastDayOf(params.entry.activity);

  return lastDay === null || lastDay > params.today ? actions : actions.filter((action) => action !== "reschedule");
};

const actionsFor = (params: ActionsForParams): EntryAction[] => {
  const { entry, day, today } = params;

  if (day < today) return pastActions(params);
  if (entry.status === "pending" || entry.status === "late") return pendingActions(params);
  if (entry.occurrence && (entry.status === "done" || entry.status === "skipped")) return ["undo"];
  if (entry.moved) return entry.moved.status === "pending" ? ["goToMoved", "undoReschedule"] : ["goToMoved"];

  return [];
};

const occurrencesDoneEarlyOn = ({ occurrences, day, dayEnd }: OccurrencesDoneEarlyOnParams) =>
  occurrences.filter(
    ({ doneEarly, confirmedAt, confirmedTz }) =>
      doneEarly && confirmedAt !== null && scheduleRules.toAppDay({ moment: new Date(confirmedAt), timeZone: confirmedTz, dayEnd }) === day,
  );

const isFutureTime = ({ now, ...params }: IsFutureTimeParams) => scheduleRules.momentOf(params) > now;

const firstDoneTime = ({ timing, day, now, dayEnd, periodStarts }: FirstDoneTimeParams): ClockTime => {
  const isPastDay = day < scheduleRules.toAppDay({ moment: now, dayEnd });

  if (timing.kind === "period") return isPastDay ? periodStarts[timing.period] : clockTimeOf(now);
  if (isFutureTime({ day, time: timing.time, now, dayEnd })) return clockTimeOf(now);

  return timing.time;
};

const postponeTime = ({ day, time, minutes, now, dayEnd }: PostponeTimeParams) => {
  const scheduled = scheduleRules.momentOf({ day, time, dayEnd });
  const from = scheduled > now ? scheduled : now;

  if (scheduleRules.minuteOfDay({ moment: from, dayEnd }) + minutes >= minutesPerDay) return null;

  return clockTimeOf(new Date(from.getTime() + minutes * 60 * 1000));
};

const timingFieldsOf = ({ entry }: EntryFieldsParams) => ({
  time: entry.timing.kind === "time" ? entry.timing.time : null,
  period: entry.timing.kind === "period" ? entry.timing.period : null,
});

const postponeFieldsOf = ({ entry }: EntryFieldsParams): PostponeFields => ({
  ...timingFieldsOf({ entry }),
  postponeCount: entry.occurrence?.postponeCount ?? 0,
});

const editFieldsOf = ({ entry }: EntryFieldsParams): EditFields => ({
  ...timingFieldsOf({ entry }),
  timeEditedAt: entry.occurrence?.timeEditedAt ?? null,
});

const recordedNoteOf = ({ occurrence, dayEnd }: RecordedNoteParams): RecordedNoteResult => {
  const { recordedAt, confirmedAt, confirmedTz, day } = occurrence;

  if (!recordedAt) return null;

  const recorded = new Date(recordedAt);
  const recordedDay = scheduleRules.toAppDay({ moment: recorded, timeZone: confirmedTz, dayEnd });

  if (recordedDay > day) return { kind: "otherDay", day: recordedDay };
  if (!confirmedAt) return null;

  const minutesApart = Math.abs(recorded.getTime() - new Date(confirmedAt).getTime()) / (60 * 1000);

  return minutesApart >= 1 ? { kind: "later", time: wallClockOf({ moment: recorded, timeZone: confirmedTz }).time } : null;
};

export const occurrenceRules = {
  actionsFor,
  changeFromDay,
  editFieldsOf,
  firstDoneTime,
  isFutureTime,
  nextDayOf,
  nextPeriodOf,
  occurrencesDoneEarlyOn,
  pastDaysToWrite,
  postponeFieldsOf,
  postponeTime,
  recordedNoteOf,
  toNewOccurrence,
  todayToWriteBeforeChange,
};
