import type { CalendarDate, ClockTime } from "@/shared/utils/date-time";

import type { Activity, ActivityTiming, NewActivityParams } from "./activity-types";

import type { Occurrence } from "../occurrences/occurrence-types";
import { scheduleRules } from "../schedule/schedule-rules";
import type { AppDay, PeriodStarts } from "../settings/settings-types";

export type ActivityBlockedReason =
  | "notRecurring"
  | "recurring"
  | "alreadyStarted"
  | "startInPast"
  | "endBeforeToday"
  | "endBeforeStart"
  | "alreadyEnded"
  | "notStarted"
  | "plannedEnd"
  | "timePassed"
  | "resolved"
  | "dateInPast"
  | "kindChanged";

export type ActivityCheck = { ok: true } | { ok: false; reason: ActivityBlockedReason };

type Clock = {
  now: Date;
  dayEnd: ClockTime;
};

export type CheckDatesParams = Clock & {
  activity: Activity;
  startOn: AppDay;
  endOn: AppDay | null;
};

export type CheckOnceDateParams = Clock & {
  activity: Activity;
  date: AppDay;
  occurrences: Occurrence[];
};

export type CheckEndParams = Clock & { activity: Activity };

export type CheckedActivityResult = { ok: true; activity: Activity } | { ok: false; reason: ActivityBlockedReason };

export type ActivityTodayParams = Clock & {
  activity: Activity;
  occurrences: Occurrence[];
  periodStarts: PeriodStarts;
};

export type MovePastEnd = {
  origin: Occurrence;
  moved: Occurrence;
};

export type CheckEditParams = ActivityTodayParams & { changes: NewActivityParams };

export type ActivityAction = "edit" | "duplicate" | "end" | "delete";

export type CountInCategoryParams = {
  activities: Activity[];
  categoryId: string | null;
};

export type WithoutCategoryParams = Omit<Clock, "now"> & {
  activities: Activity[];
  today: AppDay;
  periodStarts: PeriodStarts;
};

type CanEditOnceParams = ActivityTodayParams & {
  date: CalendarDate;
};

const recordStatuses: Occurrence["status"][] = ["done", "skipped", "notDone"];

const allowed: ActivityCheck = { ok: true };

const blocked = (reason: ActivityBlockedReason) => ({ ok: false as const, reason });

const todayOf = ({ now, dayEnd }: Clock) => scheduleRules.toAppDay({ moment: now, dayEnd });

const checkDates = ({ activity, startOn, endOn, ...clock }: CheckDatesParams): ActivityCheck => {
  const { repeat } = activity;

  if (repeat.kind === "once") return blocked("notRecurring");

  const today = todayOf(clock);

  if (startOn !== repeat.startOn && repeat.startOn <= today) return blocked("alreadyStarted");
  if (startOn !== repeat.startOn && startOn < today) return blocked("startInPast");
  if (endOn !== null && endOn !== repeat.endOn && endOn < today) return blocked("endBeforeToday");
  if (endOn !== null && endOn < startOn) return blocked("endBeforeStart");

  return allowed;
};

const checkOnceDate = ({ activity, date, occurrences, ...clock }: CheckOnceDateParams): ActivityCheck => {
  const { repeat } = activity;

  if (repeat.kind !== "once") return blocked("recurring");
  if (occurrences.some((row) => row.activityId === activity.id && row.status !== "pending")) return blocked("resolved");

  const today = todayOf(clock);

  if (repeat.date < today) return blocked("timePassed");
  if (date < today) return blocked("dateInPast");

  return allowed;
};

const checkEnd = ({ activity, ...clock }: CheckEndParams): CheckedActivityResult => {
  if (activity.repeat.kind === "once") return blocked("notRecurring");
  if (activity.endedOn !== null) return blocked("alreadyEnded");

  const today = todayOf(clock);

  if (activity.repeat.startOn > today) return blocked("notStarted");
  if (activity.repeat.endOn !== null && activity.repeat.endOn <= today) return blocked("plannedEnd");

  return { ok: true, activity: { ...activity, endedOn: today } };
};

const recordCount = (activity: Activity, occurrences: Occurrence[]) =>
  occurrences.filter(
    (occurrence) =>
      occurrence.activityId === activity.id &&
      recordStatuses.includes(occurrence.status) &&
      !scheduleRules.isAfterEnd({ activity, occurrence }),
  ).length;

const movesAfterEnd = (activity: Activity, occurrences: Occurrence[]): MovePastEnd[] =>
  occurrences.flatMap((origin) => {
    const moved = occurrences.find(({ rescheduledFromId }) => rescheduledFromId === origin.id);
    const isMovedPastEnd =
      origin.activityId === activity.id &&
      origin.status === "rescheduled" &&
      origin.day === activity.endedOn &&
      moved?.status === "pending" &&
      scheduleRules.isAfterEnd({ activity, occurrence: moved });

    return isMovedPastEnd && moved ? [{ origin, moved }] : [];
  });

const currentTiming = (activity: Activity, row: Occurrence | undefined): ActivityTiming => {
  if (row?.time) return { kind: "time", time: row.time, toleranceMinutes: 0 };
  if (row?.period) return { kind: "period", period: row.period };

  return activity.timing;
};

const currentRows = ({ activity, occurrences }: ActivityTodayParams) =>
  occurrences.filter((row) => row.activityId === activity.id && row.status !== "rescheduled");

const canDeleteOnce = (params: ActivityTodayParams): ActivityCheck => {
  const { repeat } = params.activity;

  if (repeat.kind !== "once") return blocked("recurring");

  const rows = currentRows(params);

  if (rows.some((row) => row.status !== "pending")) return blocked("resolved");

  const day = rows[0]?.day ?? repeat.date;

  return day < todayOf(params) ? blocked("timePassed") : allowed;
};

const canEditOnce = ({ date, ...params }: CanEditOnceParams): ActivityCheck => {
  const { activity, periodStarts, now, dayEnd } = params;
  const check = canDeleteOnce(params);

  if (!check.ok) return check;

  const [row] = currentRows(params);
  const day = row?.day ?? date;

  if (day > todayOf(params)) return allowed;

  const startMinute = scheduleRules.startMinute({ timing: currentTiming(activity, row), dayEnd, periodStarts });
  const nowMinute = scheduleRules.minuteOfDay({ moment: now, dayEnd });

  return startMinute <= nowMinute ? blocked("timePassed") : allowed;
};

const canEdit = (params: ActivityTodayParams): ActivityCheck => {
  const { activity } = params;

  if (activity.repeat.kind === "once") return canEditOnce({ ...params, date: activity.repeat.date });
  if (activity.endedOn !== null) return blocked("alreadyEnded");
  if (activity.repeat.endOn !== null && activity.repeat.endOn < todayOf(params)) return blocked("plannedEnd");

  return allowed;
};

const checkEdit = ({ changes, ...params }: CheckEditParams): CheckedActivityResult => {
  const { activity, occurrences, ...clock } = params;
  const check = canEdit(params);

  if (!check.ok) return check;

  const { repeat } = changes;

  if ((activity.repeat.kind === "once") !== (repeat.kind === "once")) return blocked("kindChanged");

  const dates =
    repeat.kind === "once"
      ? checkOnceDate({ activity, date: repeat.date, occurrences, ...clock })
      : checkDates({ activity, startOn: repeat.startOn, endOn: repeat.endOn, ...clock });

  if (!dates.ok) return dates;

  return { ok: true, activity: { ...activity, ...changes } };
};

const actionsFor = (params: ActivityTodayParams): ActivityAction[] => {
  const editAction = canEdit(params).ok ? ["edit" as const] : [];

  if (params.activity.repeat.kind === "once") return canDeleteOnce(params).ok ? [...editAction, "duplicate", "delete"] : ["duplicate"];

  return checkEnd(params).ok ? [...editAction, "duplicate", "end", "delete"] : [...editAction, "duplicate", "delete"];
};

const countInCategory = ({ activities, categoryId }: CountInCategoryParams) =>
  activities.filter((activity) => activity.categoryId === categoryId).length;

const withoutCategory = ({ activities, today, dayEnd, periodStarts }: WithoutCategoryParams) => {
  const endedOrder = (activity: Activity) => (scheduleRules.endedDayOf({ activity, today }) ? 1 : 0);
  const orderOf = ({ timing }: Activity) => scheduleRules.startOrder({ timing, dayEnd, periodStarts });

  return activities
    .filter(({ categoryId }) => categoryId === null)
    .sort(
      (first, second) =>
        endedOrder(first) - endedOrder(second) || orderOf(first) - orderOf(second) || first.name.localeCompare(second.name),
    );
};

export const activityRules = {
  actionsFor,
  canEdit,
  checkDates,
  checkEdit,
  checkEnd,
  checkOnceDate,
  movesAfterEnd,
  recordCount,
  canDeleteOnce,
  countInCategory,
  withoutCategory,
};
