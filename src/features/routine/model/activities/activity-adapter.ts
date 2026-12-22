import type { ClockTime, WeekdayIndex } from "@/shared/utils/date-time";

import type { ActivityRow } from "./activity-schema";
import type { Activity, ActivityRepeat, ActivityTiming } from "./activity-types";

import type { AppDay, Period } from "../settings/settings-types";

const toTiming = (row: ActivityRow): ActivityTiming => {
  if (row.timingKind === "period") return { kind: "period", period: row.period as Period };

  return { kind: "time", time: row.time as ClockTime, toleranceMinutes: row.toleranceMinutes ?? 0 };
};

const toRepeat = (row: ActivityRow): ActivityRepeat => {
  if (row.repeatKind === "once") return { kind: "once", date: row.date as AppDay };
  if (row.repeatKind === "weekdays") {
    return { kind: "weekdays", weekdays: row.weekdays as WeekdayIndex[], startOn: row.startOn as AppDay, endOn: row.endOn };
  }

  return { kind: "daily", startOn: row.startOn as AppDay, endOn: row.endOn };
};

const toActivity = (row: ActivityRow): Activity => ({
  id: row.id,
  name: row.name,
  categoryId: row.categoryId,
  timing: toTiming(row),
  repeat: toRepeat(row),
  reminder: { minutesBefore: row.remindBeforeMinutes },
  createdAt: row.createdAt,
  endedOn: row.endedOn,
});

const toActivityRow = ({ timing, repeat, reminder, ...activity }: Activity): ActivityRow => ({
  ...activity,
  remindBeforeMinutes: reminder.minutesBefore,
  timingKind: timing.kind,
  time: timing.kind === "time" ? timing.time : null,
  toleranceMinutes: timing.kind === "time" ? timing.toleranceMinutes : null,
  period: timing.kind === "period" ? timing.period : null,
  repeatKind: repeat.kind,
  date: repeat.kind === "once" ? repeat.date : null,
  weekdays: repeat.kind === "weekdays" ? repeat.weekdays : null,
  startOn: repeat.kind === "once" ? null : repeat.startOn,
  endOn: repeat.kind === "once" ? null : repeat.endOn,
});

export const activityAdapter = {
  toActivity,
  toActivityRow,
};
