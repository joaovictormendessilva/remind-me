import { useTranslation } from "react-i18next";

import { anyDateOnWeekday, weekdaysStartingOn } from "@/shared/utils/date-time";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";
import { useFormatShortWeekday } from "@/shared/utils/use-format-short-weekday";
import { useFormatTime } from "@/shared/utils/use-format-time";

import type { ActivityTiming } from "../../model/activities/activity-types";
import type { ActivityDays } from "../../model/activity-changes/activity-change-types";
import type { AppDay } from "../../model/settings/settings-types";

export const useFactText = () => {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const formatShortDate = useFormatShortDate();
  const formatShortWeekday = useFormatShortWeekday();
  const { firstWeekday } = useDeviceCalendar();

  const timingText = (timing: ActivityTiming) => {
    if (timing.kind === "period") return t(`periods.${timing.period}`);
    if (timing.toleranceMinutes === 0) return formatTime(timing.time);

    return `${formatTime(timing.time)} · ${t("activityForm.minutes", { count: timing.toleranceMinutes })}`;
  };

  const daysText = (days: ActivityDays) => {
    if (days.kind === "daily") return t("activityForm.repeat.daily");

    return weekdaysStartingOn(firstWeekday)
      .filter((weekday) => days.weekdays.includes(weekday))
      .map((weekday) => formatShortWeekday(anyDateOnWeekday(weekday)))
      .join(", ");
  };

  const dayText = (day: AppDay | null) => (day ? formatShortDate(day) : t("activityForm.noEnd"));

  return { timingText, daysText, dayText };
};
