import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";
import { clockTimeOf } from "@/shared/utils/date-time";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { StatusBadge } from "./status-badge";
import type { Category } from "../../model/categories/category-types";
import type { DayEntry } from "../../model/schedule/schedule-rules";

type EntryMetaProps = {
  entry: DayEntry;
  category?: Category;
};

export function EntryMeta({ entry, category }: EntryMetaProps) {
  const { t } = useTranslation();
  const palette = colors[useAppColorScheme()];
  const formatTime = useFormatTime();
  const { occurrence, status } = entry;
  const confirmedAt = occurrence?.confirmedAt;
  const doneTime = confirmedAt ? formatTime(clockTimeOf(new Date(confirmedAt))) : undefined;
  const badgeStatus = status === "pending" ? null : status;
  const postponeCount = occurrence?.postponeCount ?? 0;
  const plannedPeriod = occurrence?.plannedPeriod;
  const plannedTime = occurrence?.plannedTime;
  const plannedTimeName = plannedTime ? formatTime(plannedTime) : "";
  const plannedName = plannedPeriod ? t(`periodNames.${plannedPeriod}`) : plannedTimeName;
  const isEdited = Boolean(occurrence?.timeEditedAt) && postponeCount === 0;
  const editedInfo = plannedPeriod ? "today.periodEditedInfo" : "today.timeEditedInfo";

  if (!category && !badgeStatus && postponeCount === 0 && !isEdited) return null;

  return (
    <View className="min-h-4.5 flex-row flex-wrap items-center gap-x-3 gap-y-1">
      {category && (
        <View className="flex-row items-center gap-1.5">
          <View className="size-2 rounded-full" style={{ backgroundColor: palette[`category-${category.color}-tone`] }} />
          <Text variant="caption" color="text-muted">
            {category.name}
          </Text>
        </View>
      )}
      {badgeStatus && <StatusBadge status={badgeStatus} time={doneTime} />}
      {postponeCount > 0 && (
        <View className="shrink flex-row items-center gap-1">
          <Icon name="alarm-clock" size="sm" color="text-muted" />
          <Text variant="caption" color="text-muted">
            {t("today.postponedInfo", { was: plannedName, count: postponeCount })}
          </Text>
        </View>
      )}
      {isEdited && (
        <View className="shrink flex-row items-center gap-1">
          <Icon name="clock" size="sm" color="text-muted" />
          <Text variant="caption" color="text-muted">
            {t(editedInfo, { was: plannedName })}
          </Text>
        </View>
      )}
    </View>
  );
}
