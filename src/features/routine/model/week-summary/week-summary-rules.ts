import type { ActivityCount, ActivityMark, CategoryCount, DayMark, WeekSummary } from "./week-summary-types";

import type { ActivityTiming } from "../activities/activity-types";
import type { Category } from "../categories/category-types";
import { scheduleRules, type DatedEntry, type ShownDaysParams } from "../schedule/schedule-rules";
import { periods } from "../settings/settings-constants";
import { settingsRules } from "../settings/settings-rules";
import type { AppDay, DayClock } from "../settings/settings-types";

type DoneOnTimeParams = DayClock & {
  entry: DatedEntry;
};

type CategoryCountsParams = {
  summary: WeekSummary;
  categories: Category[];
};

type ActivityCountsParams = DayClock & {
  summary: WeekSummary;
};

const activityMarks: ActivityMark[] = ["notDone", "done", "skipped"];

const plannedTimingOf = ({ occurrence, timing }: DatedEntry): ActivityTiming => {
  if (!occurrence || occurrence.timeEditedAt) return timing;

  const { plannedTime, plannedPeriod, plannedToleranceMinutes } = occurrence;

  if (plannedTime) return { kind: "time", time: plannedTime, toleranceMinutes: plannedToleranceMinutes ?? 0 };
  if (plannedPeriod) return { kind: "period", period: plannedPeriod };

  return timing;
};

const isDoneOnTime = ({ entry, ...params }: DoneOnTimeParams) => {
  const confirmedAt = entry.occurrence?.confirmedAt;

  if (!confirmedAt) return true;

  const confirmed = { moment: new Date(confirmedAt), timeZone: entry.occurrence?.confirmedTz, dayEnd: params.dayEnd };
  const confirmedDay = scheduleRules.toAppDay(confirmed);

  if (confirmedDay !== entry.day) return confirmedDay < entry.day;

  return scheduleRules.minuteOfDay(confirmed) <= scheduleRules.lastOnTimeMinute({ ...params, timing: plannedTimingOf(entry) });
};

const dayMarkOf = (entries: DatedEntry[]): DayMark => {
  const shown = entries.filter(({ status }) => status !== "skipped" && status !== "rescheduled");

  if (shown.some(({ status }) => status === "notDone")) return "missing";
  if (shown.length > 0 && shown.every(({ status }) => status === "done")) return "allDone";

  return null;
};

const weekSummary = ({ days, pastDayClocks, ...params }: ShownDaysParams): WeekSummary => {
  const clockOn = (day: AppDay) => settingsRules.clockOn({ ...params, pastDayClocks, day });
  const entriesByDay = days.map((day) =>
    scheduleRules.daySections({ ...params, ...clockOn(day), day }).flatMap(({ entries }) => entries.map((entry) => ({ ...entry, day }))),
  );
  const entries = entriesByDay.flat();
  const done = entries.filter(({ status }) => status === "done");
  const doneOnTime = done.filter((entry) => isDoneOnTime({ entry, ...clockOn(entry.day) }));
  const notDone = entries.filter(({ status }) => status === "notDone");
  const counted = [...done, ...notDone];
  const periodOf = (entry: DatedEntry) => scheduleRules.periodOf({ timing: plannedTimingOf(entry), ...clockOn(entry.day) });
  const periodCounts = periods.map((period) => ({
    period,
    doneOnTime: doneOnTime.filter((entry) => periodOf(entry) === period).length,
    done: done.filter((entry) => periodOf(entry) === period).length,
    counted: counted.filter((entry) => periodOf(entry) === period).length,
  }));

  return {
    done: done.length,
    counted: counted.length,
    doneOnTime,
    doneLate: done.filter((entry) => !doneOnTime.includes(entry)),
    notDone,
    skipped: entries.filter(({ status }) => status === "skipped"),
    periods: periodCounts,
    dayMarks: Object.fromEntries(days.map((day, index) => [day, dayMarkOf(entriesByDay[index])])),
  };
};

const categoryCounts = ({ summary, categories }: CategoryCountsParams): CategoryCount[] => {
  const done = [...summary.doneOnTime, ...summary.doneLate];
  const countIn = (entries: DatedEntry[], category?: Category) =>
    entries.filter(({ activity }) => activity.categoryId === (category?.id ?? null)).length;

  return [...categories, undefined]
    .map((category) => ({
      category,
      done: countIn(done, category),
      counted: countIn([...done, ...summary.notDone], category),
    }))
    .filter(({ counted }) => counted > 0);
};

const isChangedOnce = ({ occurrence }: DatedEntry) => Boolean(occurrence?.timeEditedAt || occurrence?.rescheduledFromId);

const usualTimingOf = (entries: DatedEntry[]) => {
  const newestFirst = [...entries].sort((first, second) => second.day.localeCompare(first.day));

  return plannedTimingOf(newestFirst.find((entry) => !isChangedOnce(entry)) ?? newestFirst[0]);
};

const activityMarkOn = (entries: DatedEntry[], day: AppDay) =>
  activityMarks.find((mark) => entries.some((entry) => entry.day === day && entry.status === mark));

const activityCounts = ({ summary, dayEnd, periodStarts }: ActivityCountsParams): ActivityCount[] => {
  const { doneOnTime, doneLate, notDone, skipped } = summary;
  const entries = [...doneOnTime, ...doneLate, ...notDone, ...skipped];
  const activityIds = [...new Set(entries.map(({ activity }) => activity.id))];
  const orderOf = ({ timing }: ActivityCount) => scheduleRules.startOrder({ timing, dayEnd, periodStarts });

  return activityIds
    .map((id) => {
      const own = entries.filter(({ activity }) => activity.id === id);

      return {
        activity: own[0].activity,
        timing: usualTimingOf(own),
        done: own.filter(({ status }) => status === "done").length,
        counted: own.filter(({ status }) => status !== "skipped").length,
        marks: Object.fromEntries(own.map(({ day }) => [day, activityMarkOn(own, day)])),
      };
    })
    .sort((first, second) => orderOf(first) - orderOf(second) || first.activity.name.localeCompare(second.activity.name));
};

export const weekSummaryRules = {
  weekSummary,
  categoryCounts,
  activityCounts,
};
