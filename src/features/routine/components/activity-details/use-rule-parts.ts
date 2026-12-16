import { useTranslation } from "react-i18next";

import { anyDateOnWeekday, weekdaysStartingOn, type WeekdayIndex } from "@/shared/utils/date-time";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";
import { useFormatShortWeekday } from "@/shared/utils/use-format-short-weekday";
import { useFormatTime } from "@/shared/utils/use-format-time";

import type { Activity } from "../../model/activities/activity-types";

type RulePartsParams = {
  activity: Activity;
};

export const useRuleParts = () => {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const formatShortDate = useFormatShortDate();
  const { firstWeekday } = useDeviceCalendar();
  const formatShortWeekday = useFormatShortWeekday();

  const timingPart = ({ activity: { timing } }: RulePartsParams) => {
    if (timing.kind === "period") return t(`periods.${timing.period}`);
    if (timing.toleranceMinutes === 0) return formatTime(timing.time);

    return `${formatTime(timing.time)} · ${t("activityForm.minutes", { count: timing.toleranceMinutes })}`;
  };

  const weekdayName = (weekday: WeekdayIndex) => formatShortWeekday(anyDateOnWeekday(weekday));

  return ({ activity }: RulePartsParams): string[] => {
    const { repeat } = activity;
    const timing = timingPart({ activity });

    if (repeat.kind === "once") return [timing, t("activityDetails.onDate", { date: formatShortDate(repeat.date) })];

    const days =
      repeat.kind === "daily"
        ? t("activityForm.repeat.daily")
        : weekdaysStartingOn(firstWeekday)
            .filter((weekday) => repeat.weekdays.includes(weekday))
            .map(weekdayName)
            .join(", ");
    const end = [activity.endedOn, repeat.endOn].filter((day) => day !== null).sort()[0];
    const dates = end
      ? t("activityDetails.between", { first: formatShortDate(repeat.startOn), last: formatShortDate(end) })
      : t("activityDetails.since", { date: formatShortDate(repeat.startOn) });

    return [timing, days, dates];
  };
};
