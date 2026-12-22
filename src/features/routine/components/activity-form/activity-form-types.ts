import type { ClockTime, WeekdayIndex } from "@/shared/utils/date-time";

import type { ActivityRepeat, ActivityTiming } from "../../model/activities/activity-types";
import type { AppDay, Period } from "../../model/settings/settings-types";

export type ActivityFormValues = {
  name: string;
  categoryId: string | null;
  timingKind: ActivityTiming["kind"] | null;
  time: ClockTime | null;
  period: Period | null;
  toleranceMinutes: number;
  remindBeforeMinutes: number;
  repeatKind: ActivityRepeat["kind"] | null;
  date: AppDay | null;
  weekdays: WeekdayIndex[];
  startOn: AppDay | null;
  endOn: AppDay | null;
};
