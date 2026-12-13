import { type Calendar, getCalendars } from "expo-localization";

import type { WeekdayIndex } from "./date-time";

export const toDeviceCalendar = ({ firstWeekday, uses24hourClock }: Calendar) => ({
  firstWeekday: ((firstWeekday ?? 1) - 1) as WeekdayIndex,
  uses24HourClock: uses24hourClock ?? true,
});

export const readDeviceCalendar = () => toDeviceCalendar(getCalendars()[0]);
