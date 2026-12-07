import { View } from "react-native";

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
  const palette = colors[useAppColorScheme()];
  const formatTime = useFormatTime();
  const { occurrence, status } = entry;
  const confirmedAt = occurrence?.confirmedAt;
  const doneTime = confirmedAt ? formatTime(clockTimeOf(new Date(confirmedAt))) : undefined;
  const badgeStatus = status === "pending" || status === "skipped" ? null : status;

  if (!category && !badgeStatus) return null;

  return (
    <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
      {category && (
        <View className="flex-row items-center gap-1.5">
          <View className="size-2 rounded-full" style={{ backgroundColor: palette[`category-${category.color}-tone`] }} />
          <Text variant="caption" color="text-muted">
            {category.name}
          </Text>
        </View>
      )}
      {badgeStatus && <StatusBadge status={badgeStatus} time={doneTime} />}
    </View>
  );
}
