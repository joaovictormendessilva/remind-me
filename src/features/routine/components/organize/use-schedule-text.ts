import { useTranslation } from "react-i18next";

import { useFormatShortDate } from "@/shared/utils/use-format-short-date";

import type { Activity } from "../../model/activities/activity-types";
import { scheduleRules } from "../../model/schedule/schedule-rules";
import type { AppDay } from "../../model/settings/settings-types";
import { useFactText } from "../use-fact-text";
import { useFormatTiming } from "../use-format-timing";

type ScheduleTextParams = {
  activity: Activity;
  today: AppDay;
};

export const useScheduleText = () => {
  const { t } = useTranslation();
  const formatShortDate = useFormatShortDate();
  const formatTiming = useFormatTiming();
  const { daysText } = useFactText();

  return ({ activity, today }: ScheduleTextParams) => {
    const { repeat, timing } = activity;
    const endedDay = scheduleRules.endedDayOf({ activity, today });

    if (endedDay) return t("organize.endedOn", { date: formatShortDate(endedDay) });

    const days = repeat.kind === "once" ? t("activityDetails.onDate", { date: formatShortDate(repeat.date) }) : daysText(repeat);

    return `${days} · ${formatTiming(timing)}`;
  };
};
