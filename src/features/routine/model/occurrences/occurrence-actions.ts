import type { ClockTime } from "@/shared/utils/date-time";

import { occurrenceRules } from "./occurrence-rules";
import type { EditFields, NewOccurrence, Occurrence, PostponeFields } from "./occurrence-types";

import type { Activity } from "../activities/activity-types";
import { scheduleRules } from "../schedule/schedule-rules";
import type { AppDay, Period } from "../settings/settings-types";

export type BlockedReason =
  | "notPending"
  | "notToday"
  | "notFutureDay"
  | "notNextOccurrence"
  | "notPastDay"
  | "notResolved"
  | "notNotDone"
  | "pastDay"
  | "futureTime"
  | "otherDay"
  | "pastDayEnd"
  | "noNextPeriod"
  | "notLastPostpone"
  | "notLastEdit"
  | "notRescheduled"
  | "sameTimeTaken"
  | "afterEnd";

export type ActionResult<T> = { ok: true; occurrence: T } | { ok: false; reason: BlockedReason };

export type AnyOccurrence = Occurrence | NewOccurrence;

export type NewTiming = { kind: "time"; time: ClockTime } | { kind: "period"; period: Period };

type Clock = {
  now: Date;
  dayEnd: ClockTime;
};

export type ConfirmParams<T> = Clock & { occurrence: T; doneAt: Date; timezone: string };

export type DoneEarlyParams<T> = Clock & { occurrence: T; activity: Activity; timezone: string };

export type PostponeParams<T> = Clock & { occurrence: T; minutes: number };

export type UndoPostponeParams<T> = Clock & { occurrence: T; previous: PostponeFields };

export type EditThisParams<T> = Clock & { occurrence: T; timing: NewTiming };

export type UndoEditThisParams<T> = Clock & { occurrence: T; previous: EditFields; editedAt: string };

export type RescheduleParams = Clock & {
  occurrence: Occurrence;
  activity: Activity;
  toDay: AppDay;
  timing: NewTiming;
  toDayOccurrences: Occurrence[];
};

export type RescheduleResult =
  | { ok: true; origin: Occurrence; moved: NewOccurrence }
  | { ok: false; reason: BlockedReason };

export type UndoRescheduleParams = Clock & { origin: Occurrence; moved: Occurrence };

export type SimpleActionParams<T> = Clock & { occurrence: T };

export type CorrectPastDayParams<T> = Clock & { occurrence: T; timezone: string } & (
    | { result: "done"; doneAt: Date; doneDayEnd: ClockTime }
    | { result: "skipped" }
  );

const todayOf = ({ now, dayEnd }: Clock) => scheduleRules.toAppDay({ moment: now, dayEnd });

const blocked = (reason: BlockedReason) => ({ ok: false as const, reason });

const done = <T>(occurrence: T) => ({ ok: true as const, occurrence });

const timingFields = (timing: NewTiming) =>
  timing.kind === "time" ? { time: timing.time, period: null } : { time: null, period: timing.period };

const doneFields = (doneAt: Date, timezone: string, now: Date) => ({
  status: "done" as const,
  confirmedAt: doneAt.toISOString(),
  confirmedTz: timezone,
  recordedAt: now.toISOString(),
});

const confirm = <T extends AnyOccurrence>({ occurrence, doneAt, timezone, ...clock }: ConfirmParams<T>): ActionResult<T> => {
  if (occurrence.day !== todayOf(clock)) return blocked("notToday");
  if (occurrence.status !== "pending") return blocked("notPending");
  if (doneAt > clock.now) return blocked("futureTime");
  if (scheduleRules.toAppDay({ moment: doneAt, dayEnd: clock.dayEnd }) !== occurrence.day) return blocked("otherDay");

  return done({ ...occurrence, ...doneFields(doneAt, timezone, clock.now) });
};

const doneEarly = <T extends AnyOccurrence>({ occurrence, activity, timezone, ...clock }: DoneEarlyParams<T>): ActionResult<T> => {
  const today = todayOf(clock);

  if (occurrence.day <= today) return blocked("notFutureDay");
  if (occurrence.status !== "pending") return blocked("notPending");
  if (occurrence.day !== occurrenceRules.nextDayOf(activity, today)) return blocked("notNextOccurrence");

  return done({ ...occurrence, ...doneFields(clock.now, timezone, clock.now), doneEarly: true });
};

const postpone = <T extends AnyOccurrence>({ occurrence, minutes, ...clock }: PostponeParams<T>): ActionResult<T> => {
  if (occurrence.day !== todayOf(clock)) return blocked("notToday");
  if (occurrence.status !== "pending") return blocked("notPending");

  const postponeCount = occurrence.postponeCount + 1;

  if (occurrence.period !== null) {
    const next = occurrenceRules.nextPeriodOf(occurrence.period);

    return next ? done({ ...occurrence, period: next, postponeCount }) : blocked("noNextPeriod");
  }

  const time =
    occurrence.time && occurrenceRules.postponeTime({ day: occurrence.day, time: occurrence.time, minutes, ...clock });

  return time ? done({ ...occurrence, time, postponeCount }) : blocked("pastDayEnd");
};

const undoPostpone = <T extends AnyOccurrence>({ occurrence, previous, ...clock }: UndoPostponeParams<T>): ActionResult<T> => {
  if (occurrence.day !== todayOf(clock)) return blocked("notToday");
  if (occurrence.status !== "pending") return blocked("notPending");
  if (occurrence.postponeCount !== previous.postponeCount + 1) return blocked("notLastPostpone");

  return done({ ...occurrence, ...previous });
};

const editThis = <T extends AnyOccurrence>({ occurrence, timing, ...clock }: EditThisParams<T>): ActionResult<T> => {
  if (occurrence.status !== "pending") return blocked("notPending");
  if (occurrence.day < todayOf(clock)) return blocked("pastDay");

  return done({ ...occurrence, ...timingFields(timing), timeEditedAt: clock.now.toISOString() });
};

const undoEditThis = <T extends AnyOccurrence>({ occurrence, previous, editedAt, ...clock }: UndoEditThisParams<T>): ActionResult<T> => {
  if (occurrence.status !== "pending") return blocked("notPending");
  if (occurrence.day < todayOf(clock)) return blocked("pastDay");
  if (occurrence.timeEditedAt !== editedAt) return blocked("notLastEdit");

  return done({ ...occurrence, ...previous });
};

const sameTiming = (a: { time: ClockTime | null; period: Period | null }, b: NewTiming) =>
  b.kind === "time" ? a.time === b.time : a.period === b.period;

const isTaken = ({ activity, toDay, timing, toDayOccurrences }: RescheduleParams) => {
  const rows = toDayOccurrences.filter((row) => row.activityId === activity.id && row.status !== "rescheduled");
  const ruleRowIsThere = scheduleRules.happensOn({ activity, day: toDay }) && !toDayOccurrences.some(
    (row) => row.activityId === activity.id && row.originDay === toDay,
  );
  const timings = [...rows, ...(ruleRowIsThere ? [timingFields(activity.timing)] : [])];

  return timings.some((existing) => sameTiming(existing, timing));
};

const reschedule = (params: RescheduleParams): RescheduleResult => {
  const { occurrence, toDay, timing, now } = params;

  if (occurrence.status !== "pending") return blocked("notPending");
  if (toDay < todayOf(params)) return blocked("pastDay");
  const lastDay = scheduleRules.lastDayOf(params.activity);

  if (lastDay !== null && toDay > lastDay) return blocked("afterEnd");
  if (isTaken(params)) return blocked("sameTimeTaken");

  const { id, ...fields } = occurrence;
  const { time, period } = timingFields(timing);

  return {
    ok: true,
    origin: { ...occurrence, status: "rescheduled" },
    moved: {
      ...fields,
      day: toDay,
      plannedTime: time,
      plannedPeriod: period,
      time,
      period,
      postponeCount: 0,
      timeEditedAt: null,
      recordedAt: now.toISOString(),
      rescheduledFromId: id,
    },
  };
};

const undoReschedule = ({ origin, moved, ...clock }: UndoRescheduleParams): ActionResult<Occurrence> => {
  if (origin.status !== "rescheduled") return blocked("notRescheduled");
  if (moved.status !== "pending") return blocked("notPending");
  if (origin.day < todayOf(clock)) return blocked("pastDay");

  return done({ ...origin, status: "pending" });
};

const skip = <T extends AnyOccurrence>({ occurrence, ...clock }: SimpleActionParams<T>): ActionResult<T> => {
  if (occurrence.status !== "pending") return blocked("notPending");
  if (occurrence.day < todayOf(clock)) return blocked("pastDay");

  return done({ ...occurrence, status: "skipped", recordedAt: clock.now.toISOString() });
};

const backToPending = <T extends AnyOccurrence>({ occurrence, ...clock }: SimpleActionParams<T>): ActionResult<T> => {
  if (occurrence.status !== "done" && occurrence.status !== "skipped") return blocked("notResolved");
  if (occurrence.day < todayOf(clock)) return blocked("pastDay");

  return done({
    ...occurrence,
    status: "pending",
    confirmedAt: null,
    confirmedTz: null,
    recordedAt: null,
    doneEarly: false,
  });
};

const backToNotDone = <T extends AnyOccurrence>({ occurrence, ...clock }: SimpleActionParams<T>): ActionResult<T> => {
  if (occurrence.status !== "done" && occurrence.status !== "skipped") return blocked("notResolved");
  if (occurrence.day >= todayOf(clock)) return blocked("notPastDay");

  return done({
    ...occurrence,
    status: "notDone",
    confirmedAt: null,
    confirmedTz: null,
    recordedAt: null,
    doneEarly: false,
  });
};

const correctPastDay = <T extends AnyOccurrence>(params: CorrectPastDayParams<T>): ActionResult<T> => {
  const { occurrence, timezone, now } = params;

  if (occurrence.day >= todayOf(params)) return blocked("notPastDay");
  if (occurrence.status !== "notDone") return blocked("notNotDone");
  if (params.result === "skipped") return done({ ...occurrence, status: "skipped", recordedAt: now.toISOString() });
  if (scheduleRules.toAppDay({ moment: params.doneAt, dayEnd: params.doneDayEnd }) !== occurrence.day) return blocked("otherDay");

  return done({ ...occurrence, ...doneFields(params.doneAt, timezone, now) });
};

export const occurrenceActions = {
  confirm,
  doneEarly,
  postpone,
  undoPostpone,
  editThis,
  undoEditThis,
  reschedule,
  undoReschedule,
  skip,
  backToPending,
  backToNotDone,
  correctPastDay,
};
