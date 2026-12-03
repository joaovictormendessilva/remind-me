import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";
import { toLocalDate } from "@/shared/utils/date-time";

import type { AppDay } from "../../model/settings/settings-types";

type TodayHeaderProps = {
  day: AppDay;
  isToday: boolean;
};

export function TodayHeader({ day, isToday }: TodayHeaderProps) {
  const { t, i18n } = useTranslation();
  const date = toLocalDate(day);
  const weekday = new Intl.DateTimeFormat(i18n.language, { weekday: "long" }).format(date);
  const title = new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "long" }).format(date);
  const label = isToday ? t("today.todayLabel", { weekday }) : weekday;

  return (
    <View className="flex-row items-start justify-between gap-3">
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-1.5">
          <Icon name="sparkles" size="sm" color="accent" />
          <Text variant="small-strong" color="accent">
            {label.toLocaleUpperCase(i18n.language)}
          </Text>
        </View>
        <Text variant="display">{title}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("today.openCalendar")}
        onPress={() => router.navigate(routes.calendar)}
        className="size-11 items-center justify-center rounded-md bg-surface shadow-card active:bg-accent-soft dark:shadow-none"
      >
        <Icon name="calendar" size="md" color="accent-ink" />
      </Pressable>
    </View>
  );
}
