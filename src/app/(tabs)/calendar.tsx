import { useTranslation } from "react-i18next";

import { Icon } from "@/shared/components/icon";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";

export default function CalendarScreen() {
  const { t } = useTranslation();

  return (
    <Screen hasTabBar className="items-center justify-center gap-3">
      <Icon name="calendar" size="lg" color="accent" />
      <Text variant="title">{t("tabs.calendar")}</Text>
    </Screen>
  );
}
