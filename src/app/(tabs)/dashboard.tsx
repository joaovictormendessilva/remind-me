import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export default function DashboardScreen() {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Text className="text-title font-sans-semibold text-text">{t("tabs.dashboard")}</Text>
    </View>
  );
}
