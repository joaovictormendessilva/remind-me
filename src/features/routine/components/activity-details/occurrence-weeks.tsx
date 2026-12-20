import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { addDays, weekOf, type ClockTime } from "@/shared/utils/date-time";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";

import { OccurrenceList } from "./occurrence-list";

import type { ActivityWeek } from "../../model/schedule/schedule-rules";
import type { AppDay } from "../../model/settings/settings-types";

type OccurrenceWeeksProps = {
  weeks: ActivityWeek[];
  today: AppDay;
  dayEnd: ClockTime;
};

export function OccurrenceWeeks({ weeks, today, dayEnd }: OccurrenceWeeksProps) {
  const { t } = useTranslation();
  const { firstWeekday } = useDeviceCalendar();
  const formatShortDate = useFormatShortDate();
  const lastWeekEnd = addDays(weekOf(today, firstWeekday)[0], -1);

  const labelOf = ({ first, last }: ActivityWeek) => {
    const range = t("activityDetails.between", { first: formatShortDate(first), last: formatShortDate(last) });

    if (first <= today && today <= last) return t("activityDetails.thisWeek");
    if (last === lastWeekEnd) return t("activityDetails.lastWeek", { range });

    return range;
  };

  return (
    <View className="gap-4">
      {weeks.map((week) => (
        <OccurrenceList key={week.first} label={labelOf(week)} entries={week.entries} dayEnd={dayEnd} />
      ))}
    </View>
  );
}
