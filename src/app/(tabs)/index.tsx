import { useTranslation } from "react-i18next";

import { Icon } from "@/shared/components/icon";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";

export default function TodayScreen() {
  const { t } = useTranslation();

  return (
    <Screen hasTabBar className="items-center justify-center gap-3">
      <Icon name="house" size="lg" color="accent" />
      <Text variant="title">{t("tabs.today")}</Text>
    </Screen>
  );
}
