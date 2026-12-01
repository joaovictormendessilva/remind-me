import type { ActivityRepeat, ActivityTiming } from "./activity-types";
import type { Period } from "./routine-types";

export const periods = ["morning", "afternoon", "evening"] as const satisfies readonly Period[];

export const timingKinds = ["time", "period"] as const satisfies readonly ActivityTiming["kind"][];

export const repeatKinds = ["once", "daily", "weekdays"] as const satisfies readonly ActivityRepeat["kind"][];
