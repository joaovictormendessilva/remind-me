import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { WeekActivitiesCard } from "@/features/routine/components/dashboard/week-activities-card";
import { WeekCategoriesCard } from "@/features/routine/components/dashboard/week-categories-card";
import { WeekCountsCard } from "@/features/routine/components/dashboard/week-counts-card";
import { WeekHeader } from "@/features/routine/components/dashboard/week-header";
import { WeekPeriodsCard } from "@/features/routine/components/dashboard/week-periods-card";
import { WeekRingCard } from "@/features/routine/components/dashboard/week-ring-card";
import { activityRules } from "@/features/routine/model/activities/activity-rules";
import { useActivities } from "@/features/routine/model/activities/use-activities";
import { useCategories } from "@/features/routine/model/categories/use-categories";
import { useOccurrencesBetween } from "@/features/routine/model/occurrences/use-occurrences-between";
import { scheduleRules } from "@/features/routine/model/schedule/schedule-rules";
import { defaultSettings } from "@/features/routine/model/settings/settings-constants";
import type { AppDay } from "@/features/routine/model/settings/settings-types";
import { useFirstWeekday } from "@/features/routine/model/settings/use-first-weekday";
import { useFrozenUntil } from "@/features/routine/model/settings/use-frozen-until";
import { useSettings } from "@/features/routine/model/settings/use-settings";
import { weekSummaryRules } from "@/features/routine/model/week-summary/week-summary-rules";
import { ActionPill } from "@/shared/components/action-pill";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { EmptyState } from "@/shared/components/empty-state";
import { Screen } from "@/shared/components/screen";
import { routes } from "@/shared/constants/routes";
import { addDays, daysPerWeek, weekOf } from "@/shared/utils/date-time";
import { useNow } from "@/shared/utils/use-now";

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd, periodStarts } = settings;
  const { data: activities = [] } = useActivities();
  const { data: categories = [] } = useCategories();
  const { data: frozenUntil = null } = useFrozenUntil();
  const firstWeekday = useFirstWeekday();
  const now = useNow();
  const today = scheduleRules.toAppDay({ moment: now, dayEnd });
  const [chosenDay, setChosenDay] = useState<AppDay | null>(null);
  const week = weekOf(chosenDay ?? today, firstWeekday);
  const { data: occurrences = [] } = useOccurrencesBetween({ first: week[0], last: week[week.length - 1] });
  const summary = weekSummaryRules.weekSummary({ frozenUntil, now, ...settings, activities, occurrences, days: week });
  const categoryCounts = weekSummaryRules.categoryCounts({ summary, categories });
  const activityCounts = weekSummaryRules.activityCounts({ summary, dayEnd, periodStarts });
  const noCategoryCount = activityRules.countInCategory({ activities, categoryId: null });
  const hasNext = !week.includes(today);
  const nextWeek = weekOf(addDays(week[0], daysPerWeek), firstWeekday);

  return (
    <Screen hasTabBar className="gap-3.5">
      <BackgroundBubbles />
      <WeekHeader
        week={week}
        hasNext={hasNext}
        onPrevious={() => setChosenDay(addDays(week[0], -daysPerWeek))}
        onNext={() => setChosenDay(nextWeek.includes(today) ? null : nextWeek[0])}
      />
      {noCategoryCount > 0 && (
        <ActionPill
          icon="tag"
          text={t("organize.notice", { count: noCategoryCount })}
          actionLabel={t("organize.open")}
          onPress={() => router.push(routes.organize)}
        />
      )}
      {summary.counted + summary.skipped.length > 0 ? (
        <>
          <WeekRingCard week={week} today={today} done={summary.done} counted={summary.counted} dayMarks={summary.dayMarks} />
          <WeekCountsCard summary={summary} />
          <WeekPeriodsCard periods={summary.periods} />
          {categoryCounts.length > 0 && <WeekCategoriesCard categoryCounts={categoryCounts} />}
          <WeekActivitiesCard week={week} activityCounts={activityCounts} categories={categories} />
        </>
      ) : (
        <EmptyState
          icon="chart-column"
          title={hasNext ? t("dashboard.emptyPastTitle") : t("dashboard.emptyTitle")}
          description={hasNext ? undefined : t("dashboard.emptyDescription")}
        />
      )}
    </Screen>
  );
}
