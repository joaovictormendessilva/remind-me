import type { AppLanguage } from "@/shared/i18n/i18n";
import type { ColorScheme } from "@/shared/theme/colors";
import type { CalendarDate, ClockTime, WeekdayIndex } from "@/shared/utils/date-time";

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

export type FirstWeekday = "auto" | Extract<WeekdayIndex, 0 | 1>;

export type FirstWeekdayParams = {
  firstWeekday: FirstWeekday;
};

export type FirstWeekdayOfParams = FirstWeekdayParams & {
  deviceFirstWeekday: WeekdayIndex;
};

export type LanguageChoice = "auto" | AppLanguage;

export type LanguageParams = {
  language: LanguageChoice;
};

export type LanguageOfParams = LanguageParams & {
  deviceLanguage: AppLanguage;
};

export type ThemeChoice = "auto" | ColorScheme;

export type ThemeParams = {
  theme: ThemeChoice;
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
  firstWeekday: FirstWeekday;
  language: LanguageChoice;
  theme: ThemeChoice;
};

export type ClockOnParams = DayClock & Pick<Settings, "pastDayClocks"> & {
  day: AppDay;
};
