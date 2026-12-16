import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { BackButton } from "@/shared/components/back-button";
import { EmptyState } from "@/shared/components/empty-state";
import { Screen } from "@/shared/components/screen";

type MissingActivityProps = {
  isMissing: boolean;
};

export function MissingActivity({ isMissing }: MissingActivityProps) {
  const { t } = useTranslation();

  return (
    <Screen className="gap-4">
      <BackButton label={t("sheet.back")} onPress={() => router.back()} />
      {isMissing && <EmptyState icon="circle-alert" title={t("activityDetails.notFound")} />}
    </Screen>
  );
}
