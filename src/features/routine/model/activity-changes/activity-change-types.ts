import type { WeekdayIndex } from "@/shared/utils/date-time";

import type { ActivityTiming } from "../activities/activity-types";
import type { AppDay } from "../settings/settings-types";

export type ActivityDays = { kind: "daily" } | { kind: "weekdays"; weekdays: WeekdayIndex[] };

export type FactChange =
  | { field: "timing"; from: ActivityTiming; to: ActivityTiming }
  | { field: "days"; from: ActivityDays; to: ActivityDays }
  | { field: "date"; from: AppDay; to: AppDay }
  | { field: "start"; from: AppDay; to: AppDay }
  | { field: "end"; from: AppDay | null; to: AppDay | null };

export type ActivityChange = FactChange & {
  id: string;
  activityId: string;
  fromDay: AppDay;
  changedAt: string;
};
