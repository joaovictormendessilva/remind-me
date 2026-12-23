import {
  addDays,
  daysPerWeek,
  minutesPerDay,
  parseClockTime,
  toLocalDate,
  toMinutes,
  weekdayOf,
  wallClockOf,
  weekOf,
  type ClockTime,
  type WeekdayIndex,
} from "@/shared/utils/date-time";

import type { OccurrenceStatus } from "./schedule-types";

import type { Activity, ActivityRepeat, ActivityTiming } from "../activities/activity-types";
import type { Occurrence } from "../occurrences/occurrence-types";
import { periods } from "../settings/settings-constants";
import { settingsRules } from "../settings/settings-rules";
import type { AppDay, DayClock, PastDayClock, Period } from "../settings/settings-types";

export type ToAppDayParams = {
  moment: Date;
  timeZone?: string | null;
  dayEnd: ClockTime;
};

export type MomentOfParams = {
  day: AppDay;
  time: ClockTime;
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

export type EndedDayOfParams = {
  activity: Activity;
  today: AppDay;
};

export type IsAfterEndParams = {
  activity: Activity;
  occurrence: Occurrence;
};

export type DayClockParams = DayClock & {
  timing: ActivityTiming;
};

export type StatusOnParams = DayClockParams & {
  day: AppDay;
  now: Date;
};

export type DaySectionsParams = Omit<StatusOnParams, "timing"> & {
  activities: Activity[];
  occurrences: Occurrence[];
  frozenUntil: AppDay | null;
};

export type DaysWithEntriesParams = Omit<DaySectionsParams, "day"> & {
  days: AppDay[];
};

export type ShownDaysParams = DaysWithEntriesParams & {
  pastDayClocks: PastDayClock[];
};

export type CategoriesByDay = Record<AppDay, (string | null)[]>;

export type ActivityHistoryParams = Omit<DaySectionsParams, "activities" | "day"> & {
  activity: Activity;
};

export type ActivityWeeksParams = ActivityHistoryParams & {
  firstWeekday: WeekdayIndex;
  weekCount: number;
};

export type RecentEntriesParams = ActivityHistoryParams & {
  dayCount: number;
};

type DatedEntriesParams = ActivityHistoryParams & {
  days: AppDay[];
};

export type DatedEntry = DayEntry & {
  day: AppDay;
};

export type ActivityWeek = {
  first: AppDay;
  last: AppDay;
  entries: DatedEntry[];
};

export type ActivityWeeksResult = {
  weeks: ActivityWeek[];
  hasMore: boolean;
};

export type DayEntry = {
  activity: Activity;
  occurrence: Occurrence | null;
  timing: ActivityTiming;
  status: OccurrenceStatus;
  moved?: Occurrence;
};

export type DaySection = {
  period: Period;
  entries: DayEntry[];
};

const minutesIntoDay = (time: ClockTime, dayEnd: ClockTime) =>
  (toMinutes(time) - toMinutes(dayEnd) + minutesPerDay) % minutesPerDay;

/** With no time zone, uses the device clock, so the same moment can fall on another day after a timezone change. */
const toAppDay = ({ moment, timeZone, dayEnd }: ToAppDayParams): AppDay => {
  const { date, time } = wallClockOf({ moment, timeZone });
  const isBeforeDayEnd = toMinutes(time) < toMinutes(dayEnd);

  return isBeforeDayEnd ? addDays(date, -1) : date;
};

const momentOf = ({ day, time, dayEnd }: MomentOfParams) => {
  const isAfterMidnight = toMinutes(time) < toMinutes(dayEnd);
  const moment = toLocalDate(isAfterMidnight ? addDays(day, 1) : day);
  const { hours, minutes } = parseClockTime(time);
  moment.setHours(hours, minutes, 0, 0);

  return moment;
};

const occursOn = ({ repeat, day }: OccursOnParams) => {
  if (repeat.kind === "once") return repeat.date === day;

  const isInRange = repeat.startOn <= day && (repeat.endOn === null || day <= repeat.endOn);

  if (repeat.kind === "daily") return isInRange;

  return isInRange && repeat.weekdays.includes(weekdayOf(day));
};

const happensOn = ({ activity, day }: HappensOnParams) =>
  occursOn({ repeat: activity.repeat, day }) && (activity.endedOn === null || day <= activity.endedOn);

const isAfterEnd = ({ activity, occurrence }: IsAfterEndParams) =>
  activity.endedOn !== null && occurrence.day > activity.endedOn && occurrence.status !== "done";

const lastDayOf = (activity: Activity): AppDay | null => {
  const plannedEnd = activity.repeat.kind === "once" ? null : activity.repeat.endOn;

  if (activity.endedOn === null) return plannedEnd;
  if (plannedEnd === null) return activity.endedOn;

  return plannedEnd < activity.endedOn ? plannedEnd : activity.endedOn;
};

const endedDayOf = ({ activity, today }: EndedDayOfParams): AppDay | null => {
  const lastDay = lastDayOf(activity);
  const isEnded = activity.endedOn !== null || (lastDay !== null && lastDay < today);

  return isEnded ? lastDay : null;
};

const periodOf = ({ timing, dayEnd, periodStarts }: DayClockParams): Period => {
  if (timing.kind === "period") return timing.period;

  const minute = minutesIntoDay(timing.time, dayEnd);

  if (minute >= minutesIntoDay(periodStarts.evening, dayEnd)) return "evening";
  if (minute >= minutesIntoDay(periodStarts.afternoon, dayEnd)) return "afternoon";

  return "morning";
};

const startMinute = ({ timing, dayEnd, periodStarts }: DayClockParams) =>
  minutesIntoDay(timing.kind === "time" ? timing.time : periodStarts[timing.period], dayEnd);

const startOrder = (params: DayClockParams) => startMinute(params) * 2 + (params.timing.kind === "period" ? 0 : 1);

const periodEndMinute = (period: Period, { dayEnd, periodStarts }: DayClock) => {
  if (period === "morning") return minutesIntoDay(periodStarts.afternoon, dayEnd);
  if (period === "afternoon") return minutesIntoDay(periodStarts.evening, dayEnd);

  return minutesPerDay;
};

const lastOnTimeMinute = (params: DayClockParams) => {
  const { timing } = params;

  if (timing.kind === "time") return startMinute(params) + timing.toleranceMinutes;

  return periodEndMinute(timing.period, params) - 1;
};

const minuteOfDay = ({ moment, timeZone, dayEnd }: ToAppDayParams) =>
  minutesIntoDay(wallClockOf({ moment, timeZone }).time, dayEnd);

const statusOn = ({ day, now, ...params }: StatusOnParams): OccurrenceStatus => {
  const today = toAppDay({ moment: now, dayEnd: params.dayEnd });

  if (day > today) return "pending";
  if (day < today) return "notDone";

  return minuteOfDay({ moment: now, dayEnd: params.dayEnd }) > lastOnTimeMinute(params) ? "late" : "pending";
};

type SavedTimingParams = {
  activity: Activity;
  occurrence: Occurrence;
};

const savedTiming = ({ activity, occurrence }: SavedTimingParams): ActivityTiming => {
  if (occurrence.time) return { kind: "time", time: occurrence.time, toleranceMinutes: occurrence.plannedToleranceMinutes ?? 0 };
  if (occurrence.period) return { kind: "period", period: occurrence.period };

  return activity.timing;
};

type DayParams = Omit<StatusOnParams, "timing">;

type SavedEntryParams = DayParams & SavedTimingParams & {
  occurrences: Occurrence[];
};

type CalculatedEntryParams = DayParams & {
  activity: Activity;
};

const toSavedEntry = ({ activity, occurrence, occurrences, ...params }: SavedEntryParams): DayEntry => {
  const timing = savedTiming({ activity, occurrence });
  const { status } = occurrence;
  const isFinal = status === "done" || status === "skipped" || status === "notDone";

  if (status === "rescheduled") {
    const moved = occurrences.find(({ rescheduledFromId }) => rescheduledFromId === occurrence.id);

    return { activity, occurrence, timing, status, moved };
  }

  return { activity, occurrence, timing, status: isFinal ? status : statusOn({ ...params, timing }) };
};

const toCalculatedEntry = ({ activity, ...params }: CalculatedEntryParams): DayEntry => ({
  activity,
  occurrence: null,
  timing: activity.timing,
  status: statusOn({ ...params, timing: activity.timing }),
});

const dayEntries = ({ activities, occurrences, frozenUntil, ...params }: DaySectionsParams): DayEntry[] => {
  const { day } = params;
  const savedEntries = occurrences
    .filter((occurrence) => occurrence.day === day)
    .flatMap((occurrence) => {
      const activity = activities.find(({ id }) => id === occurrence.activityId);

      return activity && !isAfterEnd({ activity, occurrence }) ? [toSavedEntry({ ...params, activity, occurrence, occurrences })] : [];
    });

  if (frozenUntil !== null && day <= frozenUntil) return savedEntries;

  const hasRow = (activity: Activity) =>
    occurrences.some((occurrence) => occurrence.activityId === activity.id && occurrence.originDay === day);
  const calculatedEntries = activities
    .filter((activity) => happensOn({ activity, day }) && !hasRow(activity))
    .map((activity) => toCalculatedEntry({ ...params, activity }));

  return [...savedEntries, ...calculatedEntries];
};

const daySections = (params: DaySectionsParams): DaySection[] => {
  const { dayEnd, periodStarts } = params;
  const orderOf = ({ timing }: DayEntry) => startOrder({ timing, dayEnd, periodStarts });
  const entries = dayEntries(params).sort((a, b) => orderOf(a) - orderOf(b));

  return periods
    .map((period) => ({
      period,
      entries: entries.filter(({ timing }) => periodOf({ timing, dayEnd, periodStarts }) === period),
    }))
    .filter((section) => section.entries.length > 0);
};

const daysWithEntries = ({ days, ...params }: DaysWithEntriesParams) =>
  days.filter((day) => dayEntries({ ...params, day }).some(({ status }) => status !== "rescheduled"));

const categoriesByDay = ({ days, pastDayClocks, ...params }: ShownDaysParams): CategoriesByDay =>
  Object.fromEntries(
    days.map((day) => {
      const entries = daySections({ ...params, ...settingsRules.clockOn({ ...params, pastDayClocks, day }), day }).flatMap((section) => section.entries);
      const shown = entries.filter(({ status }) => status !== "rescheduled");

      return [day, [...new Set(shown.map(({ activity }) => activity.categoryId))]];
    }),
  );

const firstDayOf = ({ repeat }: Activity) => (repeat.kind === "once" ? repeat.date : repeat.startOn);

const shownSpanOf = ({ activity, ...params }: ActivityHistoryParams) => {
  const today = toAppDay({ moment: params.now, dayEnd: params.dayEnd });
  const ownRows = params.occurrences.filter(({ activityId }) => activityId === activity.id);
  const movedDays = ownRows.filter(({ rescheduledFromId }) => rescheduledFromId !== null).map(({ day }) => day);
  const plannedFirst = firstDayOf(activity);
  const firstCalculated = params.frozenUntil && plannedFirst <= params.frozenUntil ? addDays(params.frozenUntil, 1) : plannedFirst;
  const plannedLast = activity.repeat.kind === "once" ? activity.repeat.date : lastDayOf(activity);
  const firstDay = [firstCalculated, ...ownRows.map(({ day }) => day)].sort()[0];
  const lastDay = plannedLast && [plannedLast, ...movedDays].sort().reverse()[0];
  const newestDay = lastDay && lastDay < today ? lastDay : today;

  return { firstDay, newestDay };
};

const datedEntriesOn = ({ activity, days, ...params }: DatedEntriesParams): DatedEntry[] =>
  days.flatMap((day) => dayEntries({ ...params, activities: [activity], day }).map((entry) => ({ ...entry, day })));

const activityWeeks = ({ firstWeekday, weekCount, ...params }: ActivityWeeksParams): ActivityWeeksResult => {
  const { firstDay, newestDay } = shownSpanOf(params);
  const weekDays = Array.from({ length: weekCount }, (_, index) => weekOf(addDays(newestDay, -daysPerWeek * index), firstWeekday));
  const weeks = weekDays
    .map((days) => ({
      first: days[0],
      last: days[days.length - 1],
      entries: datedEntriesOn({ ...params, days: [...days].reverse().filter((day) => day <= newestDay && day >= firstDay) }),
    }))
    .filter(({ entries }) => entries.length > 0);
  const oldestShown = weekDays[weekDays.length - 1][0];

  return { weeks, hasMore: oldestShown > firstDay };
};

const shownDaysOf = (params: ActivityHistoryParams) => {
  const { firstDay, newestDay } = shownSpanOf(params);
  const days: AppDay[] = [];

  for (let day = newestDay; day >= firstDay; day = addDays(day, -1)) days.push(day);

  return days;
};

const recentEntries = ({ dayCount, ...params }: RecentEntriesParams): DatedEntry[] =>
  datedEntriesOn({ ...params, days: shownDaysOf(params).slice(0, dayCount) });

const entryCount = (params: ActivityHistoryParams) => datedEntriesOn({ ...params, days: shownDaysOf(params) }).length;

export const scheduleRules = {
  toAppDay,
  momentOf,
  occursOn,
  happensOn,
  isAfterEnd,
  lastDayOf,
  endedDayOf,
  periodOf,
  startMinute,
  startOrder,
  lastOnTimeMinute,
  minuteOfDay,
  statusOn,
  daySections,
  daysWithEntries,
  categoriesByDay,
  activityWeeks,
  recentEntries,
  entryCount,
};
