import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/components/button";
import { Icon } from "@/shared/components/icon";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";

export default function SettingsScreen() {
  const { t } = useTranslation();

  return (
    <Screen hasTabBar className="items-center justify-center gap-3">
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
    </Screen>
  );
}
