import type { ClockTime } from "@/shared/utils/date-time";

import { defaultSettings } from "./settings-constants";
import type { SettingRow } from "./settings-schema";
import type { AppDay, PeriodStarts, Settings } from "./settings-types";

const valueIn = (rows: SettingRow[], key: string) => rows.find((row) => row.key === key)?.value;

const toSettings = (rows: SettingRow[]): Settings => ({
  dayEnd: (valueIn(rows, "dayEnd") as ClockTime | undefined) ?? defaultSettings.dayEnd,
  periodStarts: (valueIn(rows, "periodStarts") as PeriodStarts | undefined) ?? defaultSettings.periodStarts,
});

const toFrozenUntil = (rows: SettingRow[]) => (valueIn(rows, "frozenUntil") as AppDay | undefined) ?? null;

export const settingsAdapter = {
  toSettings,
  toFrozenUntil,
};
