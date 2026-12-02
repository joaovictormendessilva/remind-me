import type { ActivityRepeat, ActivityTiming } from "./activity-types";
import type { Period, PeriodStarts } from "./routine-types";

export const periods = ["morning", "afternoon", "evening"] as const satisfies readonly Period[];

export const timingKinds = ["time", "period"] as const satisfies readonly ActivityTiming["kind"][];

export const repeatKinds = ["once", "daily", "weekdays"] as const satisfies readonly ActivityRepeat["kind"][];

export const defaultPeriodStarts = {
  morning: "06:00",
  afternoon: "12:00",
  evening: "18:00",
} as const satisfies PeriodStarts;
