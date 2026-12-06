import {
  addDays,
  calendarDateOf,
  parseClockTime,
  toClockTime,
  weekdayOf,
  type ClockTime,
} from "@/shared/utils/date-time";

import type { OccurrenceStatus } from "./schedule-types";
import type { Activity, ActivityRepeat, ActivityTiming } from "../activities/activity-types";
import { periods } from "../settings/settings-constants";
import type { AppDay, Period, PeriodStarts } from "../settings/settings-types";

export type ToAppDayParams = {
  moment: Date;
  dayEnd: ClockTime;
};

export type OccursOnParams = {
  repeat: ActivityRepeat;
  day: AppDay;
};

export type HappensOnParams = {
  activity: Activity;
  day: AppDay;
};

export type DayClockParams = {
  timing: ActivityTiming;
  dayEnd: ClockTime;
  periodStarts: PeriodStarts;
};

export type StatusOnParams = DayClockParams & {
  day: AppDay;
  now: Date;
};

export type DaySectionsParams = Omit<StatusOnParams, "timing"> & {
  activities: Activity[];
};

export type DayEntry = {
  activity: Activity;
  status: OccurrenceStatus;
};

export type DaySection = {
  period: Period;
  entries: DayEntry[];
};

const minutesPerDay = 24 * 60;

const toMinutes = (time: ClockTime) => {
  const { hours, minutes } = parseClockTime(time);

  return hours * 60 + minutes;
};

const minutesIntoDay = (time: ClockTime, dayEnd: ClockTime) =>
  (toMinutes(time) - toMinutes(dayEnd) + minutesPerDay) % minutesPerDay;

/** Uses the device clock, so the same moment can fall on another day after a timezone change. */
const toAppDay = ({ moment, dayEnd }: ToAppDayParams): AppDay => {
  const momentMinutes = moment.getHours() * 60 + moment.getMinutes();
  const clockDate = calendarDateOf(moment);
  const isBeforeDayEnd = momentMinutes < toMinutes(dayEnd);

  return isBeforeDayEnd ? addDays(clockDate, -1) : clockDate;
};

const occursOn = ({ repeat, day }: OccursOnParams) => {
  if (repeat.kind === "once") return repeat.date === day;

  const isInRange = repeat.startOn <= day && (repeat.endOn === null || day <= repeat.endOn);

  if (repeat.kind === "daily") return isInRange;

  return isInRange && repeat.weekdays.includes(weekdayOf(day));
};

const happensOn = ({ activity, day }: HappensOnParams) =>
  occursOn({ repeat: activity.repeat, day }) && (activity.endedOn === null || day < activity.endedOn);

const periodOf = ({ timing, dayEnd, periodStarts }: DayClockParams): Period => {
  if (timing.kind === "period") return timing.period;

  const minute = minutesIntoDay(timing.time, dayEnd);

  if (minute >= minutesIntoDay(periodStarts.evening, dayEnd)) return "evening";
  if (minute >= minutesIntoDay(periodStarts.afternoon, dayEnd)) return "afternoon";

  return "morning";
};

const startMinute = ({ timing, dayEnd, periodStarts }: DayClockParams) =>
  minutesIntoDay(timing.kind === "time" ? timing.time : periodStarts[timing.period], dayEnd);

const periodEndMinute = (period: Period, { dayEnd, periodStarts }: Omit<DayClockParams, "timing">) => {
  if (period === "morning") return minutesIntoDay(periodStarts.afternoon, dayEnd);
  if (period === "afternoon") return minutesIntoDay(periodStarts.evening, dayEnd);

  return minutesPerDay;
};

const lastOnTimeMinute = (params: DayClockParams) => {
  const { timing } = params;

  if (timing.kind === "time") return startMinute(params) + timing.toleranceMinutes;

  return periodEndMinute(timing.period, params) - 1;
};

const minuteOfDay = ({ moment, dayEnd }: ToAppDayParams) =>
  minutesIntoDay(toClockTime({ hours: moment.getHours(), minutes: moment.getMinutes() }), dayEnd);

const statusOn = ({ day, now, ...params }: StatusOnParams): OccurrenceStatus => {
  const today = toAppDay({ moment: now, dayEnd: params.dayEnd });

  if (day > today) return "pending";
  if (day < today) return "notDone";

  return minuteOfDay({ moment: now, dayEnd: params.dayEnd }) > lastOnTimeMinute(params) ? "late" : "pending";
};

const daySections = ({ activities, ...params }: DaySectionsParams): DaySection[] => {
  const { day, dayEnd, periodStarts } = params;
  const sortKey = ({ timing }: Activity) =>
    startMinute({ timing, dayEnd, periodStarts }) * 2 + (timing.kind === "period" ? 0 : 1);
  const dayActivities = activities
    .filter((activity) => happensOn({ activity, day }))
    .sort((a, b) => sortKey(a) - sortKey(b));

  return periods
    .map((period) => ({
      period,
      entries: dayActivities
        .filter(({ timing }) => periodOf({ timing, dayEnd, periodStarts }) === period)
        .map((activity) => ({ activity, status: statusOn({ ...params, timing: activity.timing }) })),
    }))
    .filter(({ entries }) => entries.length > 0);
};

export const scheduleRules = {
  toAppDay,
  occursOn,
  happensOn,
  periodOf,
  startMinute,
  minuteOfDay,
  statusOn,
  daySections,
};
