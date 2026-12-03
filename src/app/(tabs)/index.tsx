import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useRoutineMemory } from "@/features/routine/model/routine-memory-provider";
import { Icon } from "@/shared/components/icon";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";

export default function TodayScreen() {
  const { t } = useTranslation();
  const { activities } = useRoutineMemory();

  return (
    <Screen hasTabBar className="items-center justify-center gap-3">
      <Icon name="house" size="lg" color="accent" />
      <Text variant="title">{t("tabs.today")}</Text>
      <View className="gap-1">
        {activities.map((activity) => (
          <Text key={activity.id} variant="small" color="text-muted" align="center">
            {activity.name}
          </Text>
        ))}
      </View>
    </Screen>
  );
}
