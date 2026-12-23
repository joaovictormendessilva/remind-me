import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { DataSection } from "@/features/routine/components/settings/data-section";
import { GeneralSection } from "@/features/routine/components/settings/general-section";
import { NotificationsSection } from "@/features/routine/components/settings/notifications-section";
import { RoutineSection } from "@/features/routine/components/settings/routine-section";
import { SettingsMenu } from "@/features/routine/components/settings/settings-menu";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { Button } from "@/shared/components/button";
import { PageHeader } from "@/shared/components/page-header";
import { Screen } from "@/shared/components/screen";
import { routes } from "@/shared/constants/routes";

export default function SettingsScreen() {
  const { t } = useTranslation();

  return (
    <Screen hasTabBar className="gap-4">
      <BackgroundBubbles />
      <PageHeader label={t("settings.label")} labelIcon="sparkles" title={t("tabs.settings")} />
      <RoutineSection />
      <GeneralSection />
      <SettingsMenu />
      <NotificationsSection />
      <DataSection />
      {__DEV__ && (
        <Button
          label="Catálogo"
          variant="plain"
          icon="layout-grid"
          onPress={() => router.push(routes.catalog)}
        />
      )}
      {__DEV__ && (
        <Button
          label="Cenários de teste"
          variant="plain"
          icon="flask-conical"
          onPress={() => router.push(routes.scenarios)}
        />
      )}
    </Screen>
  );
}
