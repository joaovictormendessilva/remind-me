import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { MissingActivity } from "@/features/routine/components/activity-details/missing-activity";
import { OccurrenceWeeks } from "@/features/routine/components/activity-details/occurrence-weeks";
import { useActivityHistory } from "@/features/routine/components/activity-details/use-activity-history";
import { scheduleRules } from "@/features/routine/model/schedule/schedule-rules";
import { BackButton } from "@/shared/components/back-button";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { Button } from "@/shared/components/button";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHeader } from "@/shared/components/page-header";
import { Screen } from "@/shared/components/screen";
import { SummaryPill } from "@/shared/components/summary-pill";
import { Text } from "@/shared/components/text";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";

const weeksPerPage = 2;

export default function ActivityOccurrencesScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activity, category, history, isMissing } = useActivityHistory({ activityId: id });
  const { firstWeekday } = useDeviceCalendar();
  const [weekCount, setWeekCount] = useState(weeksPerPage);

  if (!activity || !history) return <MissingActivity isMissing={isMissing} />;

  const today = scheduleRules.toAppDay({ moment: history.now, dayEnd: history.dayEnd });
  const { weeks, hasMore } = scheduleRules.activityWeeks({ ...history, firstWeekday, weekCount });

  return (
    <Screen className="gap-4">
      <BackgroundBubbles />
      <BackButton label={t("sheet.back")} onPress={() => router.back()} />
      <PageHeader label={activity.name} labelIcon={category?.icon ?? "tag"} title={t("activityDetails.occurrences")} />
      <SummaryPill
        parts={[
          <Text key="count" variant="small-strong" color="text-muted">
            {t("activityDetails.recordCount", { count: scheduleRules.entryCount(history) })}
          </Text>,
        ]}
      />
      {weeks.length > 0 ? (
        <OccurrenceWeeks weeks={weeks} today={today} dayEnd={history.dayEnd} />
      ) : (
        <EmptyState icon="calendar" title={t("activityDetails.emptyTitle")} description={t("activityDetails.emptyDescription")} />
      )}
      {hasMore && (
        <View className="items-center">
          <Button label={t("activityDetails.showMore")} variant="secondary" onPress={() => setWeekCount((count) => count + weeksPerPage)} />
        </View>
      )}
    </Screen>
  );
}
