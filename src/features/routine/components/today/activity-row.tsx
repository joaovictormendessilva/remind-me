import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Text } from "@/shared/components/text";

import { TimeChip } from "./time-chip";

import type { Category } from "../../model/categories/category-types";
import type { DayEntry } from "../../model/schedule/schedule-rules";
import { EntryMeta } from "../entry-meta";

type ActivityRowProps = {
  entry: DayEntry;
  category?: Category;
  isFirst: boolean;
  onPress?: () => void;
};

export function ActivityRow({ entry, category, isFirst, onPress }: ActivityRowProps) {
  const { t } = useTranslation();
  const { activity, timing, status } = entry;
  const isFinished = status === "done" || status === "skipped" || status === "notDone" || status === "rescheduled";

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={onPress ? t("today.openActions", { name: activity.name }) : undefined}
      disabled={!onPress}
      onPress={onPress}
      className="px-3.5 active:bg-pressed"
    >
      <View className={`flex-row items-center gap-3 py-2.5 ${isFirst ? "" : "border-t border-background"}`}>
        <TimeChip timing={timing} isFaded={isFinished} />
        <View className="flex-1 gap-1">
          <Text variant="body-strong" color={isFinished ? "text-muted" : "title-ink"}>
            {activity.name}
          </Text>
          <EntryMeta entry={entry} category={category} />
        </View>
      </View>
    </Pressable>
  );
}
