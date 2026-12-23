import type { Category } from "../categories/category-types";
import type { DatedEntry } from "../schedule/schedule-rules";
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
