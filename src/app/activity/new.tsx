import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/shared/components/button";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";

export default function NewActivityScreen() {
  const { t } = useTranslation();

  return (
    <Screen>
      <View className="flex-row items-center justify-between px-2 py-2">
        <Button label={t("activityForm.cancel")} variant="plain" onPress={() => router.back()} />
        <Text variant="body-strong">{t("activityForm.title")}</Text>
        <Button label={t("activityForm.save")} variant="plain" disabled onPress={() => {}} />
      </View>
    </Screen>
  );
}
