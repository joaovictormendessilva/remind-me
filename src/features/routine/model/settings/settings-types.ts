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

export type DayClock = {
  dayEnd: ClockTime;
  periodStarts: PeriodStarts;
};

export type PastDayClock = DayClock & {
  until: AppDay;
};

export type Settings = DayClock & {
  periodAlerts: PeriodAlerts;
  pastDayClocks: PastDayClock[];
};

export type ClockOnParams = Omit<Settings, "periodAlerts"> & {
  day: AppDay;
};
