import type { ActivityReminder, ActivityRepeat, ActivityTiming } from "./activity-types";

export const timingKinds = ["time", "period"] as const satisfies readonly ActivityTiming["kind"][];

export const repeatKinds = ["once", "daily", "weekdays"] as const satisfies readonly ActivityRepeat["kind"][];

export const defaultReminder = { minutesBefore: 0 } as const satisfies ActivityReminder;
