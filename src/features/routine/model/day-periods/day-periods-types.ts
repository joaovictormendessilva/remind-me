import type { ClockTime } from "@/shared/utils/date-time";

import type { AppDay, Period, Settings } from "../settings/settings-types";

export type DayTimeField = { kind: "start"; period: Period } | { kind: "alert"; period: Period } | { kind: "dayEnd" };

export type DayTimeParams = {
  settings: Settings;
  field: DayTimeField;
};

export type NewDayTimeParams = DayTimeParams & {
  time: ClockTime;
};

export type ChangeDayTimeParams = NewDayTimeParams & {
  now: Date;
};

export type TimeRange = {
  first: ClockTime;
  last: ClockTime;
};

export type ChangeDayTimeResult =
  | { ok: true; settings: Settings; movedAlerts: Period[]; yesterday: AppDay; reopenedDay: AppDay | null }
  | { ok: false; reason: "outOfRange" };
