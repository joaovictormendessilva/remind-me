import type { ClockTime } from "@/shared/utils/date-time";

import type { FirstWeekday, LanguageChoice, Period, PeriodAlerts, PeriodStarts, Settings, ThemeChoice } from "./settings-types";

export const periods = ["morning", "afternoon", "evening"] as const satisfies readonly Period[];

export const firstWeekdays = ["auto", 0, 1] as const satisfies readonly FirstWeekday[];

export const languageChoices = ["auto", "pt-BR", "en"] as const satisfies readonly LanguageChoice[];

export const themeChoices = ["auto", "light", "dark"] as const satisfies readonly ThemeChoice[];

export const defaultPeriodStarts = {
  morning: "06:00",
  afternoon: "12:00",
  evening: "18:00",
} as const satisfies PeriodStarts;

export const defaultPeriodAlerts = {
  morning: "08:00",
  afternoon: "14:00",
  evening: "19:00",
} as const satisfies PeriodAlerts;

export const defaultDayEnd: ClockTime = "00:00";

export const defaultSettings = {
  dayEnd: defaultDayEnd,
  periodStarts: defaultPeriodStarts,
  periodAlerts: defaultPeriodAlerts,
  pastDayClocks: [],
  firstWeekday: "auto",
  language: "auto",
  theme: "auto",
} as const satisfies Settings;
