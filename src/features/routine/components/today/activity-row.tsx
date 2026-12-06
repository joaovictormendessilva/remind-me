import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@/shared/components/text";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { StatusBadge } from "./status-badge";
import type { Category } from "../../model/categories/category-types";
import type { DayEntry } from "../../model/schedule/schedule-rules";

type ActivityRowProps = {
  entry: DayEntry;
  category?: Category;
  headClassName: string;
  isFirst: boolean;
};

export function ActivityRow({ entry, category, headClassName, isFirst }: ActivityRowProps) {
  const { t } = useTranslation();
  const palette = colors[useAppColorScheme()];
  const formatTime = useFormatTime();
  const { activity, timing, status } = entry;
  const isTime = timing.kind === "time";

  return (
    <View className={`flex-row items-center gap-3 py-2.5 ${isFirst ? "" : "border-t border-background"}`}>
      <View
        className={`h-7.5 min-w-[58px] items-center justify-center rounded-sm px-2 ${isTime ? "bg-accent-soft" : headClassName}`}
      >
        <Text variant="small-strong" color={isTime ? "accent-ink" : "title-ink"}>
          {isTime ? formatTime(timing.time) : t(`periods.${timing.period}`)}
        </Text>
      </View>
      <View className="flex-1 gap-0.5">
        <Text variant="body-strong" color="title-ink">
          {activity.name}
        </Text>
        {category && (
          <View className="flex-row items-center gap-1.5">
            <View
              className="size-2 rounded-full"
              style={{ backgroundColor: palette[`category-${category.color}-tone`] }}
            />
            <Text variant="caption" color="text-muted">
              {category.name}
            </Text>
          </View>
        )}
      </View>
      {(status === "late" || status === "notDone") && <StatusBadge status={status} />}
    </View>
  );
}
