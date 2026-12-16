import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { ChangeLog } from "@/features/routine/components/activity-details/change-log";
import { MissingActivity } from "@/features/routine/components/activity-details/missing-activity";
import { useActivityHistory } from "@/features/routine/components/activity-details/use-activity-history";
import { BackButton } from "@/shared/components/back-button";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { PageHeader } from "@/shared/components/page-header";
import { Screen } from "@/shared/components/screen";
import { SummaryPill } from "@/shared/components/summary-pill";
import { Text } from "@/shared/components/text";

export default function ActivityChangesScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activity, category, changes, isMissing } = useActivityHistory({ activityId: id });

  if (!activity) return <MissingActivity isMissing={isMissing} />;

  return (
    <Screen className="gap-4">
      <BackgroundBubbles />
      <BackButton label={t("sheet.back")} onPress={() => router.back()} />
      <PageHeader label={activity.name} labelIcon={category?.icon ?? "tag"} title={t("activityDetails.changes")} />
      <SummaryPill
        parts={[
          <Text key="note" variant="small-strong" color="text-muted">
            {t("activityDetails.changesNote")}
          </Text>,
        ]}
      />
      <ChangeLog activity={activity} changes={changes} />
    </Screen>
  );
}
