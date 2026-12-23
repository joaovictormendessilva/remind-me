import type { Activity, ActivityTiming } from "../activities/activity-types";
import type { Category } from "../categories/category-types";
import type { DatedEntry } from "../schedule/schedule-rules";
import type { OccurrenceStatus } from "../schedule/schedule-types";
import type { AppDay, Period } from "../settings/settings-types";

export type PeriodCount = {
  period: Period;
  doneOnTime: number;
  done: number;
  counted: number;
};

export type CategoryCount = {
  category?: Category;
  done: number;
  counted: number;
};

export type ActivityMark = Extract<OccurrenceStatus, "done" | "notDone" | "skipped">;

export type ActivityCount = {
  activity: Activity;
  timing: ActivityTiming;
  done: number;
  counted: number;
  marks: Partial<Record<AppDay, ActivityMark>>;
};

export type DayMark = "allDone" | "missing" | null;

export type WeekSummary = {
  done: number;
  counted: number;
  doneOnTime: DatedEntry[];
  doneLate: DatedEntry[];
  notDone: DatedEntry[];
  skipped: DatedEntry[];
  periods: PeriodCount[];
  dayMarks: Record<AppDay, DayMark>;
};
