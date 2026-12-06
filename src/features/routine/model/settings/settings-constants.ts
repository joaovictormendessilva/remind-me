import type { ClockTime } from "@/shared/utils/date-time";

import type { Period, PeriodStarts, Settings } from "./settings-types";

export const periods = ["morning", "afternoon", "evening"] as const satisfies readonly Period[];

export const defaultPeriodStarts = {
  morning: "06:00",
  afternoon: "12:00",
  evening: "18:00",
} as const satisfies PeriodStarts;

export const defaultDayEnd: ClockTime = "00:00";

export const defaultSettings = {
  dayEnd: defaultDayEnd,
  periodStarts: defaultPeriodStarts,
} as const satisfies Settings;
