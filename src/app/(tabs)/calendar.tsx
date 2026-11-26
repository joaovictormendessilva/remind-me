import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Icon } from "@/shared/components/icon";

export default function CalendarScreen() {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-background">
      <Icon name="calendar" size="lg" color="accent" />
      <Text className="text-title font-sans-semibold text-text">{t("tabs.calendar")}</Text>
    </View>
  );
}
