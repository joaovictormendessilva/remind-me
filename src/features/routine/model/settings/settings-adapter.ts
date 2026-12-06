import type { ClockTime } from "@/shared/utils/date-time";

import { defaultSettings } from "./settings-constants";
import type { SettingRow } from "./settings-schema";
import type { PeriodStarts, Settings } from "./settings-types";

const toSettings = (rows: SettingRow[]): Settings => {
  const valueOf = (key: keyof Settings) => rows.find((row) => row.key === key)?.value;

  return {
    dayEnd: (valueOf("dayEnd") as ClockTime | undefined) ?? defaultSettings.dayEnd,
    periodStarts: (valueOf("periodStarts") as PeriodStarts | undefined) ?? defaultSettings.periodStarts,
  };
};

export const settingsAdapter = {
  toSettings,
};
