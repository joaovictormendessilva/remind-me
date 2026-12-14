import type { CalendarDate, ClockTime } from "@/shared/utils/date-time";

// starts at the day end setting, not at midnight
export type AppDay = CalendarDate;

export type Period = "morning" | "afternoon" | "evening";

export type PeriodStarts = Record<Period, ClockTime>;

export type PeriodAlerts = Record<Period, ClockTime>;

export type TimeZoneParams = {
  timeZone: string;
};

export type TimeZoneNoticeParams = {
  saved: string | null;
  current: string;
};

export type Settings = {
  dayEnd: ClockTime;
  periodStarts: PeriodStarts;
  periodAlerts: PeriodAlerts;
};
