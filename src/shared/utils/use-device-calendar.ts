import { useCalendars } from "expo-localization";

import type { WeekdayIndex } from "./date-time";

export const useDeviceCalendar = () => {
  const [calendar] = useCalendars();

  return {
    firstWeekday: ((calendar.firstWeekday ?? 1) - 1) as WeekdayIndex,
    uses24HourClock: calendar.uses24hourClock ?? true,
  };
};
