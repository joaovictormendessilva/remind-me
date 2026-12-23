import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Text } from "@/shared/components/text";
import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";
import { anyDateOnWeekday, parseCalendarDate, toLocalDate, type WeekdayIndex, weekdaysStartingOn } from "@/shared/utils/date-time";
import { useFormatWeekdayLetter } from "@/shared/utils/use-format-weekday-letter";

import type { Category } from "../../model/categories/category-types";
import type { CategoriesByDay } from "../../model/schedule/schedule-rules";
import type { AppDay } from "../../model/settings/settings-types";

const dotsShown = 3;

type MonthGridProps = {
  weeks: (AppDay | null)[][];
  today: AppDay;
  firstWeekday: WeekdayIndex;
  categoriesByDay: CategoriesByDay;
  categories: Category[];
  onSelect: (day: AppDay) => void;
};

export function MonthGrid({ weeks, today, firstWeekday, categoriesByDay, categories, onSelect }: MonthGridProps) {
  const { t, i18n } = useTranslation();
  const palette = colors[useAppColorScheme()];
  const formatWeekdayLetter = useFormatWeekdayLetter();
  const labelFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "long", day: "numeric", month: "long" });
  const dotColor = (categoryId: string | null) => {
    const category = categories.find(({ id }) => id === categoryId);

    return category ? palette[`category-${category.color}-tone`] : palette["text-muted"];
  };

  return (
    <View className="gap-1.5">
      <View className="flex-row gap-1.5">
        {weekdaysStartingOn(firstWeekday).map((weekday) => (
          <View key={weekday} className="flex-1">
            <Text variant="caption" color="text-muted" align="center">
              {formatWeekdayLetter(anyDateOnWeekday(weekday))}
            </Text>
          </View>
        ))}
      </View>
      {weeks.map((week, weekIndex) => (
        <View key={weekIndex} className="flex-row gap-1.5">
          {week.map((day, dayIndex) => {
            if (day === null) return <View key={dayIndex} className="h-13 flex-1" />;

            const isToday = day === today;
            const label = labelFormat.format(toLocalDate(day));

            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityLabel={isToday ? t("calendar.todayLabel", { day: label }) : label}
                onPress={() => onSelect(day)}
                className={`h-13 flex-1 items-center justify-center gap-1 rounded-md ${isToday ? "bg-accent active:bg-accent-ink" : "bg-surface active:bg-accent-soft"}`}
              >
                <Text variant="body-strong" color={isToday ? "on-accent" : "text"}>
                  {parseCalendarDate(day).day}
                </Text>
                <View className="h-1 flex-row gap-[3px]">
                  {categoriesByDay[day].slice(0, dotsShown).map((categoryId) => (
                    <View
                      key={categoryId ?? "none"}
                      className="size-1 rounded-full"
                      style={{ backgroundColor: isToday ? palette["on-accent"] : dotColor(categoryId) }}
                    />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
