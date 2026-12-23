import type { ClockOnParams, DayClock, TimeZoneNoticeParams } from "./settings-types";

const showsTimeZoneNotice = ({ saved, current }: TimeZoneNoticeParams) => saved !== null && saved !== current;

const clockOn = ({ dayEnd, periodStarts, pastDayClocks, day }: ClockOnParams): DayClock => {
  const past = pastDayClocks.find(({ until }) => day <= until);

  return past ? { dayEnd: past.dayEnd, periodStarts: past.periodStarts } : { dayEnd, periodStarts };
};

export const settingsRules = {
  clockOn,
  showsTimeZoneNotice,
};
