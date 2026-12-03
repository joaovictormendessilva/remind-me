import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Text } from "@/shared/components/text";
import { addDays, daysPerWeek, parseCalendarDate, toLocalDate, weekdayOf } from "@/shared/utils/date-time";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";

import type { AppDay } from "../../model/settings/settings-types";

type WeekStripProps = {
  day: AppDay;
  today: AppDay;
  hasActivities: (day: AppDay) => boolean;
  onSelect: (day: AppDay) => void;
};

export function WeekStrip({ day, today, hasActivities, onSelect }: WeekStripProps) {
  const { i18n } = useTranslation();
  const { firstWeekday } = useDeviceCalendar();
  const letterFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "narrow" });
  const labelFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "long", day: "numeric", month: "long" });
  const weekStart = addDays(day, -((weekdayOf(day) - firstWeekday + daysPerWeek) % daysPerWeek));
  const week = Array.from({ length: daysPerWeek }, (_, offset) => addDays(weekStart, offset));

  return (
    <View className="flex-row gap-1.5">
      {week.map((weekDay) => {
        const selected = weekDay === day;
        const date = toLocalDate(weekDay);
        const textColor = selected ? "on-accent" : weekDay === today ? "accent-ink" : "text";
        const dotColor = selected ? "bg-on-accent" : "bg-accent opacity-40";
        const dot = hasActivities(weekDay) ? dotColor : "bg-transparent";

        return (
          <Pressable
            key={weekDay}
            accessibilityRole="button"
            accessibilityLabel={labelFormat.format(date)}
            accessibilityState={{ selected }}
            onPress={() => onSelect(weekDay)}
            className={`min-h-15 flex-1 items-center justify-center gap-0.5 rounded-md ${selected ? "bg-accent" : "bg-surface active:bg-accent-soft"}`}
          >
            <Text variant="caption" color={selected ? "on-accent" : "text-muted"}>
              {letterFormat.format(date).toLocaleUpperCase(i18n.language)}
            </Text>
            <Text variant="body-strong" color={textColor}>
              {parseCalendarDate(weekDay).day}
            </Text>
            <View className={`size-1 rounded-full ${dot}`} />
          </Pressable>
        );
      })}
    </View>
  );
}
