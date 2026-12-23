import { useTranslation } from "react-i18next";

import { useFormatShortDate } from "@/shared/utils/use-format-short-date";

import type { Activity } from "../../model/activities/activity-types";
import { useFactText } from "../use-fact-text";

type RulePartsParams = {
  activity: Activity;
};

export const useRuleParts = () => {
  const { t } = useTranslation();
  const formatShortDate = useFormatShortDate();
  const { timingText, daysText } = useFactText();

  return ({ activity }: RulePartsParams): string[] => {
    const { repeat, reminder } = activity;
    const isTime = activity.timing.kind === "time";
    const timing = [
      timingText(activity.timing),
      ...(isTime && reminder.minutesBefore > 0 ? [t("activityDetails.remindEarly", { count: reminder.minutesBefore })] : []),
    ];

    if (repeat.kind === "once") return [...timing, t("activityDetails.onDate", { date: formatShortDate(repeat.date) })];

    const end = [activity.endedOn, repeat.endOn].filter((day) => day !== null).sort()[0];
    const dates = end
      ? t("activityDetails.between", { first: formatShortDate(repeat.startOn), last: formatShortDate(end) })
      : t("activityDetails.since", { date: formatShortDate(repeat.startOn) });

    return [...timing, daysText(repeat), dates];
  };
};
