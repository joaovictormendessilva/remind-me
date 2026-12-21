import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";
import { wallClockOf } from "@/shared/utils/date-time";
import { useFormatDay } from "@/shared/utils/use-format-day";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { StatusBadge } from "./status-badge";

import type { Category } from "../model/categories/category-types";
import type { DayEntry } from "../model/schedule/schedule-rules";

type EntryMetaProps = {
  entry: DayEntry;
  category?: Category;
};

export function EntryMeta({ entry, category }: EntryMetaProps) {
  const { t } = useTranslation();
  const palette = colors[useAppColorScheme()];
  const formatTime = useFormatTime();
  const formatDay = useFormatDay();
  const { occurrence, status } = entry;
  const movedTo = entry.moved?.day;
  const confirmed = occurrence?.confirmedAt
    ? wallClockOf({ moment: new Date(occurrence.confirmedAt), timeZone: occurrence.confirmedTz })
    : null;
  const isDoneEarly = status === "done" && Boolean(occurrence?.doneEarly);
  const doneTime = confirmed ? formatTime(confirmed.time) : undefined;
  const doneEarlyTime = confirmed ? `${formatDay(confirmed.date)}, ${doneTime}` : undefined;
  const isMoved = status === "rescheduled";
  const badgeStatus = status === "pending" || isMoved ? null : isDoneEarly ? "doneEarly" : status;
  const postponeCount = isMoved ? 0 : (occurrence?.postponeCount ?? 0);
  const plannedPeriod = occurrence?.plannedPeriod;
  const plannedTime = occurrence?.plannedTime;
  const plannedTimeName = plannedTime ? formatTime(plannedTime) : "";
  const plannedName = plannedPeriod ? t(`periodNames.${plannedPeriod}`) : plannedTimeName;
  const hasEdit = !isMoved && Boolean(occurrence?.timeEditedAt);
  const isEdited = hasEdit && postponeCount === 0;
  const postponedInfo = hasEdit ? "today.postponedOnlyInfo" : "today.postponedInfo";
  const editedInfo = plannedPeriod ? "today.periodEditedInfo" : "today.timeEditedInfo";
  const movedFrom = occurrence?.rescheduledFromId ? occurrence.originDay : null;

  if (!category && !badgeStatus && postponeCount === 0 && !isEdited && !movedTo && !movedFrom) return null;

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
      {badgeStatus && <StatusBadge status={badgeStatus} time={isDoneEarly ? doneEarlyTime : doneTime} />}
      {movedTo && (
        <View className="shrink flex-row items-center gap-1">
          <Icon name="calendar-arrow-up" size="sm" color="text-muted" />
          <Text variant="small-strong" color="text-muted">
            {t("today.movedTo", { day: formatDay(movedTo) })}
          </Text>
        </View>
      )}
      {movedFrom && (
        <View className="shrink flex-row items-center gap-1">
          <Icon name="calendar-arrow-down" size="sm" color="text-muted" />
          <Text variant="caption" color="text-muted">
            {t("today.movedFrom", { day: formatDay(movedFrom) })}
          </Text>
        </View>
      )}
      {postponeCount > 0 && (
        <View className="shrink flex-row items-center gap-1">
          <Icon name="alarm-clock" size="sm" color="text-muted" />
          <Text variant="caption" color="text-muted">
            {t(postponedInfo, { was: plannedName, count: postponeCount })}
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
