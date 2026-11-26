import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/shared/components/button";
import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";

export default function SettingsScreen() {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-background">
      <Icon name="settings-2" size="lg" color="accent" />
      <Text variant="title">{t("tabs.settings")}</Text>
      {__DEV__ && (
        <Button
          label="Catálogo"
          variant="plain"
          icon="layout-grid"
          onPress={() => router.push(routes.catalog)}
        />
      )}
    </View>
  );
}
