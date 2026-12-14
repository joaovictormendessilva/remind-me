import type { TimeZoneNoticeParams } from "./settings-types";

const showsTimeZoneNotice = ({ saved, current }: TimeZoneNoticeParams) => saved !== null && saved !== current;

export const settingsRules = {
  showsTimeZoneNotice,
};
