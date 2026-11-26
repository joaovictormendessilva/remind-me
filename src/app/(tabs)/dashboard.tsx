import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

export default function DashboardScreen() {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-background">
      <Icon name="chart-column" size="lg" color="accent" />
      <Text variant="title">{t("tabs.dashboard")}</Text>
    </View>
  );
}
