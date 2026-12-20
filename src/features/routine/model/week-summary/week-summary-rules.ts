import type { DayMark, WeekSummary } from "./week-summary-types";

import type { ActivityTiming } from "../activities/activity-types";
import { scheduleRules, type DatedEntry, type DaysWithEntriesParams, type DayClockParams } from "../schedule/schedule-rules";
import { periods } from "../settings/settings-constants";

type DoneOnTimeParams = Omit<DayClockParams, "timing"> & {
  entry: DatedEntry;
};

const plannedTimingOf = ({ activity, occurrence, timing }: DatedEntry): ActivityTiming => {
  if (!occurrence || occurrence.timeEditedAt) return timing;

  const toleranceMinutes = activity.timing.kind === "time" ? activity.timing.toleranceMinutes : 0;

  if (occurrence.plannedTime) return { kind: "time", time: occurrence.plannedTime, toleranceMinutes };
  if (occurrence.plannedPeriod) return { kind: "period", period: occurrence.plannedPeriod };

  return timing;
};

const isDoneOnTime = ({ entry, ...params }: DoneOnTimeParams) => {
  const confirmedAt = entry.occurrence?.confirmedAt;

  if (!confirmedAt) return true;

  const confirmed = new Date(confirmedAt);
  const confirmedDay = scheduleRules.toAppDay({ moment: confirmed, dayEnd: params.dayEnd });

  if (confirmedDay !== entry.day) return confirmedDay < entry.day;

  return scheduleRules.minuteOfDay({ moment: confirmed, dayEnd: params.dayEnd }) <= scheduleRules.lastOnTimeMinute({ ...params, timing: plannedTimingOf(entry) });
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

export const weekSummaryRules = {
  weekSummary,
};
