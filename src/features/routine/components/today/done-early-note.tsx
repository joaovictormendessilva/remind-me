import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { useFormatDay } from "@/shared/utils/use-format-day";

import type { Activity } from "../../model/activities/activity-types";
import type { Occurrence } from "../../model/occurrences/occurrence-types";

type DoneEarlyNoteProps = {
  activity: Activity;
  occurrence: Occurrence;
};

export function DoneEarlyNote({ activity, occurrence }: DoneEarlyNoteProps) {
  const { t } = useTranslation();
  const formatDay = useFormatDay();

  return (
    <View className="flex-row items-center gap-1.5 pr-6 pl-1">
      <Icon name="calendar-check" size="sm" color="done-ink" />
      <Text variant="small" color="text-muted">
        {t("today.doneEarlyNote", { name: activity.name, day: formatDay(occurrence.day) })}
      </Text>
    </View>
  );
}
