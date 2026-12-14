import { type Calendar, getCalendars } from "expo-localization";

import { isOffsetOutdated, type OffsetParams, type WeekdayIndex } from "./date-time";

export const toDeviceCalendar = ({ firstWeekday, uses24hourClock, timeZone }: Calendar) => ({
  firstWeekday: ((firstWeekday ?? 1) - 1) as WeekdayIndex,
  uses24HourClock: uses24hourClock ?? true,
  timeZone: timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
});

export const readDeviceCalendar = () => toDeviceCalendar(getCalendars()[0]);

export const isDeviceOffsetOutdated = ({ moment }: Pick<OffsetParams, "moment">) => isOffsetOutdated({ moment, timeZone: readDeviceCalendar().timeZone });
