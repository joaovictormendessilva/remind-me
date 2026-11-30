import { useTranslation } from "react-i18next";

import { Icon } from "@/shared/components/icon";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";

export default function DashboardScreen() {
  const { t } = useTranslation();

  return (
    <Screen hasTabBar className="items-center justify-center gap-3">
      <Icon name="chart-column" size="lg" color="accent" />
      <Text variant="title">{t("tabs.dashboard")}</Text>
    </Screen>
  );
}
