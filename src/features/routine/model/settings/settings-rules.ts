import type { WeekdayIndex } from "@/shared/utils/date-time";

import type { ClockOnParams, DayClock, FirstWeekdayOfParams, TimeZoneNoticeParams } from "./settings-types";

const showsTimeZoneNotice = ({ saved, current }: TimeZoneNoticeParams) => saved !== null && saved !== current;

const clockOn = ({ dayEnd, periodStarts, pastDayClocks, day }: ClockOnParams): DayClock => {
  const past = pastDayClocks.find(({ until }) => day <= until);

  return past ? { dayEnd: past.dayEnd, periodStarts: past.periodStarts } : { dayEnd, periodStarts };
};

const firstWeekdayOf = ({ firstWeekday, deviceFirstWeekday }: FirstWeekdayOfParams): WeekdayIndex =>
  firstWeekday === "auto" ? deviceFirstWeekday : firstWeekday;

export const settingsRules = {
  clockOn,
  firstWeekdayOf,
  showsTimeZoneNotice,
};
