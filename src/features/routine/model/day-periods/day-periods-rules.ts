import { addDays, minutesPerDay, minutesToClockTime, toMinutes, type ClockTime } from "@/shared/utils/date-time";

import { dayTimeStep, latestDayEnd, movedAlertMinutes } from "./day-periods-constants";
import type {
  ChangeDayTimeParams,
  ChangeDayTimeResult,
  DayTimeField,
  DayTimeParams,
  NewDayTimeParams,
  TimeRange,
} from "./day-periods-types";

import { scheduleRules } from "../schedule/schedule-rules";
import { periods } from "../settings/settings-constants";
import { settingsRules } from "../settings/settings-rules";
import type { AppDay, PastDayClock, Period, Settings } from "../settings/settings-types";

type PeriodParams = {
  settings: Settings;
  period: Period;
};

type FieldParams = {
  field: DayTimeField;
};

type AlertMinuteParams = {
  settings: Settings;
  time: ClockTime;
};

type KeepClockParams = {
  settings: Settings;
  until: AppDay;
};

const timeOf = ({ settings, field }: DayTimeParams): ClockTime => {
  if (field.kind === "dayEnd") return settings.dayEnd;

  return field.kind === "start" ? settings.periodStarts[field.period] : settings.periodAlerts[field.period];
};

const periodEndOf = ({ settings: { dayEnd, periodStarts }, period }: PeriodParams) => {
  const next = periods[periods.indexOf(period) + 1];

  return next ? toMinutes(periodStarts[next]) : minutesPerDay + toMinutes(dayEnd);
};

const alertMinuteOf = ({ settings: { dayEnd }, time }: AlertMinuteParams) => {
  const minute = toMinutes(time);

  return minute < toMinutes(dayEnd) ? minute + minutesPerDay : minute;
};

const minutesRangeOf = ({ settings, field }: DayTimeParams) => {
  const { dayEnd, periodStarts } = settings;

  if (field.kind === "dayEnd") return { first: 0, last: Math.min(toMinutes(latestDayEnd), toMinutes(periodStarts.morning)) };

  const { period } = field;

  if (field.kind === "alert") return { first: toMinutes(periodStarts[period]), last: periodEndOf({ settings, period }) - dayTimeStep };

  const previous = periods[periods.indexOf(period) - 1];
  const first = previous ? toMinutes(periodStarts[previous]) + dayTimeStep : toMinutes(dayEnd);
  const end = Math.min(periodEndOf({ settings, period }), minutesPerDay);

  return { first, last: end - dayTimeStep };
};

const rangeOf = (params: DayTimeParams): TimeRange => {
  const { first, last } = minutesRangeOf(params);

  return { first: minutesToClockTime(first), last: minutesToClockTime(last) };
};

const isInRange = ({ time, ...params }: NewDayTimeParams) => {
  const { first, last } = minutesRangeOf(params);
  const minute = params.field.kind === "alert" ? alertMinuteOf({ settings: params.settings, time }) : toMinutes(time);

  return minute >= first && minute <= last;
};

const withTime = ({ settings, field, time }: NewDayTimeParams): Settings => {
  if (field.kind === "dayEnd") return { ...settings, dayEnd: time };
  if (field.kind === "start") return { ...settings, periodStarts: { ...settings.periodStarts, [field.period]: time } };

  return { ...settings, periodAlerts: { ...settings.periodAlerts, [field.period]: time } };
};

const isAlertOutside = ({ settings, period }: PeriodParams) =>
  !isInRange({ settings, field: { kind: "alert", period }, time: settings.periodAlerts[period] });

const movedAlertOf = ({ settings, period }: PeriodParams) => {
  const { first, last } = minutesRangeOf({ settings, field: { kind: "alert", period } });

  return minutesToClockTime(first + movedAlertMinutes <= last ? first + movedAlertMinutes : first);
};

const keepClock = ({ settings, until }: KeepClockParams): PastDayClock[] => [
  ...settings.pastDayClocks.filter((past) => past.until < until),
  { ...settingsRules.clockOn({ ...settings, day: until }), until },
];

const changesClock = ({ field }: FieldParams) => field.kind !== "alert";

const change = ({ settings, field, time, now }: ChangeDayTimeParams): ChangeDayTimeResult => {
  if (!isInRange({ settings, field, time })) return { ok: false, reason: "outOfRange" };

  const changed = withTime({ settings, field, time });
  const movedAlerts = periods.filter((period) => isAlertOutside({ settings: changed, period }));
  const movedTimes = Object.fromEntries(movedAlerts.map((period) => [period, movedAlertOf({ settings: changed, period })]));
  const todayBefore = scheduleRules.toAppDay({ moment: now, dayEnd: settings.dayEnd });
  const today = scheduleRules.toAppDay({ moment: now, dayEnd: changed.dayEnd });
  const yesterday = addDays(today, -1);

  return {
    ok: true,
    settings: {
      ...changed,
      periodAlerts: { ...changed.periodAlerts, ...movedTimes },
      pastDayClocks: changesClock({ field }) ? keepClock({ settings, until: yesterday }) : settings.pastDayClocks,
    },
    movedAlerts,
    yesterday,
    reopenedDay: today < todayBefore ? today : null,
  };
};

export const dayPeriodsRules = {
  timeOf,
  rangeOf,
  isInRange,
  change,
};
