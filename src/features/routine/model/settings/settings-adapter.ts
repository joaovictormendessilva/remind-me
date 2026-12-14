import type { ClockTime } from "@/shared/utils/date-time";

import { defaultSettings } from "./settings-constants";
import type { SettingRow } from "./settings-schema";
import type { AppDay, PeriodAlerts, PeriodStarts, Settings } from "./settings-types";

const valueIn = (rows: SettingRow[], key: string) => rows.find((row) => row.key === key)?.value;

const toSettings = (rows: SettingRow[]): Settings => ({
  dayEnd: (valueIn(rows, "dayEnd") as ClockTime | undefined) ?? defaultSettings.dayEnd,
  periodStarts: (valueIn(rows, "periodStarts") as PeriodStarts | undefined) ?? defaultSettings.periodStarts,
  periodAlerts: (valueIn(rows, "periodAlerts") as PeriodAlerts | undefined) ?? defaultSettings.periodAlerts,
});

const toFrozenUntil = (rows: SettingRow[]): AppDay | null => (valueIn(rows, "frozenUntil") as AppDay | undefined) ?? null;

const toTimeZone = (rows: SettingRow[]): string | null => (valueIn(rows, "timeZone") as string | undefined) ?? null;

export const settingsAdapter = {
  toSettings,
  toFrozenUntil,
  toTimeZone,
};
