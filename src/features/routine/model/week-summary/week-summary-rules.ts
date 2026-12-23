import type { CategoryCount, DayMark, WeekSummary } from "./week-summary-types";

import type { ActivityTiming } from "../activities/activity-types";
import type { Category } from "../categories/category-types";
import { scheduleRules, type DatedEntry, type DaysWithEntriesParams, type DayClockParams } from "../schedule/schedule-rules";
import { periods } from "../settings/settings-constants";

type DoneOnTimeParams = Omit<DayClockParams, "timing"> & {
  entry: DatedEntry;
};

type CategoryCountsParams = {
  summary: WeekSummary;
  categories: Category[];
};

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

const weekSummary = ({ days, ...params }: DaysWithEntriesParams): WeekSummary => {
  const { dayEnd, periodStarts } = params;
  const entriesByDay = days.map((day) =>
    scheduleRules.daySections({ ...params, day }).flatMap(({ entries }) => entries.map((entry) => ({ ...entry, day }))),
  );
  const entries = entriesByDay.flat();
  const done = entries.filter(({ status }) => status === "done");
  const doneOnTime = done.filter((entry) => isDoneOnTime({ entry, dayEnd, periodStarts }));
  const notDone = entries.filter(({ status }) => status === "notDone");
  const counted = [...done, ...notDone];
  const periodOf = (entry: DatedEntry) => scheduleRules.periodOf({ timing: plannedTimingOf(entry), dayEnd, periodStarts });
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

export const weekSummaryRules = {
  weekSummary,
  categoryCounts,
};
