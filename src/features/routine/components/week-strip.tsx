import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Text } from "@/shared/components/text";
import { parseCalendarDate, toLocalDate } from "@/shared/utils/date-time";
import { useFormatWeekdayLetter } from "@/shared/utils/use-format-weekday-letter";

import type { AppDay } from "../model/settings/settings-types";

type WeekStripProps = {
  week: AppDay[];
  day: AppDay;
  today: AppDay;
  fullDotDays: AppDay[];
  hollowDotDays?: AppDay[];
  dayNotes?: Record<AppDay, string>;
  onSelect?: (day: AppDay) => void;
};

export function WeekStrip({ week, day, today, fullDotDays, hollowDotDays = [], dayNotes = {}, onSelect }: WeekStripProps) {
  const { i18n } = useTranslation();
  const formatWeekdayLetter = useFormatWeekdayLetter();
  const labelFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "long", day: "numeric", month: "long" });

  return (
    <View className="flex-row gap-1.5">
      {week.map((weekDay) => {
        const selected = weekDay === day;
        const date = toLocalDate(weekDay);
        const textColor = selected ? "on-accent" : weekDay === today ? "accent-ink" : "text";
        const fullDot = selected ? "bg-on-accent" : "bg-accent opacity-40";
        const hollowDot = selected ? "border border-on-accent" : "border border-text-muted";
        const emptyDot = hollowDotDays.includes(weekDay) ? hollowDot : "bg-transparent";
        const dot = fullDotDays.includes(weekDay) ? fullDot : emptyDot;

        return (
          <Pressable
            key={weekDay}
            accessibilityRole={onSelect ? "button" : undefined}
            accessibilityLabel={[labelFormat.format(date), dayNotes[weekDay]].filter(Boolean).join(", ")}
            accessibilityState={{ selected }}
            disabled={!onSelect}
            onPress={() => onSelect?.(weekDay)}
            className={`min-h-15 flex-1 items-center justify-center gap-0.5 rounded-md ${selected ? "bg-accent" : "bg-surface active:bg-accent-soft"}`}
          >
            <Text variant="caption" color={selected ? "on-accent" : "text-muted"}>
              {formatWeekdayLetter(date)}
            </Text>
            <Text variant="body-strong" color={textColor}>
              {parseCalendarDate(weekDay).day}
            </Text>
            <View key={dot} className={`size-1 rounded-full ${dot}`} />
          </Pressable>
        );
      })}
    </View>
  );
}
