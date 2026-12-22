import type { ClockTime, WeekdayIndex } from "@/shared/utils/date-time";

import type { AppDay, Period } from "../settings/settings-types";

export type ActivityTiming =
  | { kind: "time"; time: ClockTime; toleranceMinutes: number }
  | { kind: "period"; period: Period };

export type ActivityRepeat =
  | { kind: "once"; date: AppDay }
  | { kind: "daily"; startOn: AppDay; endOn: AppDay | null }
  | { kind: "weekdays"; weekdays: WeekdayIndex[]; startOn: AppDay; endOn: AppDay | null };

export type ActivityReminder = {
  minutesBefore: number;
};

export type Activity = {
  id: string;
  name: string;
  categoryId: string | null;
  timing: ActivityTiming;
  repeat: ActivityRepeat;
  reminder: ActivityReminder;
  createdAt: string;
  endedOn: AppDay | null;
};

export type NewActivityParams = Omit<Activity, "id" | "createdAt" | "endedOn">;

export type ActivityParams = {
  activityId: string;
};
