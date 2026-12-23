import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ActivitySummary } from "@/features/routine/components/activity-details/activity-summary";
import { MissingActivity } from "@/features/routine/components/activity-details/missing-activity";
import { OccurrenceList } from "@/features/routine/components/activity-details/occurrence-list";
import { useActivityHistory } from "@/features/routine/components/activity-details/use-activity-history";
import { activityRules } from "@/features/routine/model/activities/activity-rules";
import { scheduleRules } from "@/features/routine/model/schedule/schedule-rules";
import { BackButton } from "@/shared/components/back-button";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { Divider } from "@/shared/components/divider";
import { EmptyState } from "@/shared/components/empty-state";
import { HeaderButton } from "@/shared/components/header-button";
import { IconTile } from "@/shared/components/icon-tile";
import { ListRow } from "@/shared/components/list-row";
import { Screen } from "@/shared/components/screen";
import { SectionCard } from "@/shared/components/section-card";
import { routes } from "@/shared/constants/routes";

const recentDayCount = 7;

export default function ActivityDetailsScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activity, category, changes, history, isMissing } = useActivityHistory({ activityId: id });

  if (!activity || !history) return <MissingActivity isMissing={isMissing} />;

  const entries = scheduleRules.recentEntries({ ...history, dayCount: recentDayCount });

  return (
    <Screen className="gap-4">
      <BackgroundBubbles />
      <BackButton label={t("sheet.back")} onPress={() => router.back()} />
      <ActivitySummary
        activity={activity}
        category={category}
        action={
          activityRules.canEdit(history).ok && (
            <HeaderButton icon="pencil" label={t("activityActions.edit")} onPress={() => router.push({ pathname: routes.editActivity, params: { id } })} />
          )
        }
      />
      {entries.length > 0 ? (
        <OccurrenceList label={t("activityDetails.lastDays", { count: recentDayCount })} entries={entries} dayEnd={history.dayEnd} />
      ) : (
        <EmptyState icon="calendar" title={t("activityDetails.emptyTitle")} description={t("activityDetails.emptyDescription")} />
      )}
      <SectionCard label={t("activityDetails.history")}>
        <View>
          <ListRow
            leading={<IconTile icon="list" />}
            title={t("activityDetails.allOccurrences")}
            description={t("activityDetails.recordCount", { count: scheduleRules.entryCount(history) })}
            onPress={() => router.push({ pathname: routes.activityOccurrences, params: { id } })}
          />
          <Divider />
          <ListRow
            leading={<IconTile icon="history" />}
            title={t("activityDetails.changes")}
            description={t("activityDetails.changeCount", { count: changes.length + 1 })}
            onPress={() => router.push({ pathname: routes.activityChanges, params: { id } })}
          />
        </View>
      </SectionCard>
    </Screen>
  );
}
