import { addDays, type ClockTime } from "@/shared/utils/date-time";

import type { NewOccurrence, Occurrence } from "./occurrence-types";
import type { Activity } from "../activities/activity-types";
import { scheduleRules, type DayEntry } from "../schedule/schedule-rules";
import type { AppDay, PeriodStarts } from "../settings/settings-types";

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

export type EntryAction = "doneNow" | "undo";

export type ActionsForParams = {
  entry: DayEntry;
  day: AppDay;
  today: AppDay;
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
  const notDoneIds = occurrences.filter((row) => row.status === "pending" && row.day <= yesterday).map(({ id }) => id);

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

const actionsFor = ({ entry, day, today }: ActionsForParams): EntryAction[] => {
  if (day !== today) return [];
  if (entry.status === "pending" || entry.status === "late") return ["doneNow"];
  if (entry.occurrence && (entry.status === "done" || entry.status === "skipped")) return ["undo"];

  return [];
};

export const occurrenceRules = {
  actionsFor,
  pastDaysToWrite,
  toNewOccurrence,
  todayToWriteBeforeChange,
};
