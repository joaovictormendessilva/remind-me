import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { IconTile } from "@/shared/components/icon-tile";
import { ListRow } from "@/shared/components/list-row";
import { SectionCard } from "@/shared/components/section-card";
import { routes } from "@/shared/constants/routes";

export function RoutineSection() {
  const { t } = useTranslation();

  return (
    <SectionCard label={t("settings.routine")}>
      <ListRow
        leading={<IconTile icon="clock" />}
        title={t("settings.dayPeriods")}
        description={t("settings.dayPeriodsDescription")}
        onPress={() => router.push(routes.dayPeriods)}
      />
    </SectionCard>
  );
}
