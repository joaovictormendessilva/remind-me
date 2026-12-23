import type { ClockTime } from "@/shared/utils/date-time";

import { defaultSettings } from "./settings-constants";
import type { SettingRow } from "./settings-schema";
import type { AppDay, FirstWeekday, LanguageChoice, PastDayClock, PeriodAlerts, PeriodStarts, Settings, ThemeChoice } from "./settings-types";

const valueIn = (rows: SettingRow[], key: string) => rows.find((row) => row.key === key)?.value;

const toSettings = (rows: SettingRow[]): Settings => ({
  dayEnd: (valueIn(rows, "dayEnd") as ClockTime | undefined) ?? defaultSettings.dayEnd,
  periodStarts: (valueIn(rows, "periodStarts") as PeriodStarts | undefined) ?? defaultSettings.periodStarts,
  periodAlerts: (valueIn(rows, "periodAlerts") as PeriodAlerts | undefined) ?? defaultSettings.periodAlerts,
  pastDayClocks: (valueIn(rows, "pastDayClocks") as PastDayClock[] | undefined) ?? defaultSettings.pastDayClocks,
  firstWeekday: (valueIn(rows, "firstWeekday") as FirstWeekday | undefined) ?? defaultSettings.firstWeekday,
  language: (valueIn(rows, "language") as LanguageChoice | undefined) ?? defaultSettings.language,
  theme: (valueIn(rows, "theme") as ThemeChoice | undefined) ?? defaultSettings.theme,
});

const toSettingRows = (settings: Settings): SettingRow[] => Object.entries(settings).map(([key, value]) => ({ key, value }));

const toFrozenUntil = (rows: SettingRow[]): AppDay | null => (valueIn(rows, "frozenUntil") as AppDay | undefined) ?? null;

const toTimeZone = (rows: SettingRow[]): string | null => (valueIn(rows, "timeZone") as string | undefined) ?? null;

export const settingsAdapter = {
  toSettings,
  toSettingRows,
  toFrozenUntil,
  toTimeZone,
};
