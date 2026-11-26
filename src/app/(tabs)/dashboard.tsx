import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export default function DashboardScreen() {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center">
      <Text className="text-lg font-semibold">{t("tabs.dashboard")}</Text>
    </View>
  );
}
