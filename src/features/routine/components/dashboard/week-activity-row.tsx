import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

import type { Category } from "../../model/categories/category-types";
import type { AppDay } from "../../model/settings/settings-types";
import type { ActivityCount } from "../../model/week-summary/week-summary-types";
import { CategoryTile } from "../category-tile";
import { useFormatTiming } from "../use-format-timing";

const markLooks = {
  done: "size-2 rounded-full bg-accent",
  notDone: "size-2 rounded-full border-[1.5px] border-accent",
  skipped: "h-0.5 w-2 rounded-full bg-text-muted",
} as const;

type WeekActivityRowProps = {
  week: AppDay[];
  dayNames: Record<AppDay, string>;
  activityCount: ActivityCount;
  category?: Category;
  onPress: () => void;
};

export function WeekActivityRow({ week, dayNames, activityCount, category, onPress }: WeekActivityRowProps) {
  const { t } = useTranslation();
  const formatTiming = useFormatTiming();
  const { activity, timing, done, counted, marks } = activityCount;
  const plannedText = formatTiming(timing);
  const countText = counted > 0 ? t("dashboard.doneOf", { done, counted }) : t("dashboard.onlySkipped", { count: Object.keys(marks).length });
  const markTexts = week.flatMap((day) => {
    const mark = marks[day];

    return mark ? [`${dayNames[day]} ${t(`dashboard.marks.${mark}`)}`] : [];
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[activity.name, plannedText, countText, ...markTexts].join(", ")}
      onPress={onPress}
      className="-mx-2 flex-row items-center gap-3 rounded-md px-2 py-2 active:bg-pressed"
    >
      <CategoryTile category={category} size="sm" />
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-baseline gap-2.5">
          <View className="flex-1">
            <Text variant="body">{activity.name}</Text>
          </View>
          <Text variant="small-strong" color="text-muted">
            {countText}
          </Text>
        </View>
        <View className="flex-row items-center gap-2.5">
          <View className="flex-1">
            <Text variant="small" color="text-muted">
              {plannedText}
            </Text>
          </View>
          <View className="flex-row">
            {week.map((day) => {
              const mark = marks[day];

              return (
                <View key={day} className="w-4 items-center justify-center">
                  {mark && <View className={markLooks[mark]} />}
                </View>
              );
            })}
          </View>
        </View>
      </View>
      <Icon name="chevron-right" size="sm" color="text-muted" />
    </Pressable>
  );
}
