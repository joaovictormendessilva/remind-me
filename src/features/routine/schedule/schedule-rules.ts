import { addDays, calendarDateOf, parseClockTime, type ClockTime } from "@/shared/utils/date-time";

import type { AppDay } from "../routine-types";

export type ToAppDayParams = {
  moment: Date;
  dayEnd: ClockTime;
};

/** Uses the device clock, so the same moment can fall on another day after a timezone change. */
const toAppDay = ({ moment, dayEnd }: ToAppDayParams): AppDay => {
  const { hours, minutes } = parseClockTime(dayEnd);
  const dayEndMinutes = hours * 60 + minutes;
  const momentMinutes = moment.getHours() * 60 + moment.getMinutes();
  const clockDate = calendarDateOf(moment);
  const isBeforeDayEnd = momentMinutes < dayEndMinutes;

  return isBeforeDayEnd ? addDays(clockDate, -1) : clockDate;
};

export const scheduleRules = {
  toAppDay,
};
