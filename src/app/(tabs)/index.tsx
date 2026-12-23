import { router, useLocalSearchParams } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { DaySummary } from "@/features/routine/components/today/day-summary";
import { DoneEarlyNote } from "@/features/routine/components/today/done-early-note";
import { EntryActionsHandle, EntryActionsSheet } from "@/features/routine/components/today/entry-actions-sheet";
import { PeriodSection } from "@/features/routine/components/today/period-section";
import { RemindersLateBanner } from "@/features/routine/components/today/reminders-late-banner";
import { RemindersOffBanner } from "@/features/routine/components/today/reminders-off-banner";
import { TimeZoneNotice } from "@/features/routine/components/today/time-zone-notice";
import { TodayHeader } from "@/features/routine/components/today/today-header";
import { WeekStrip } from "@/features/routine/components/week-strip";
import { useActivities } from "@/features/routine/model/activities/use-activities";
import { useCategories } from "@/features/routine/model/categories/use-categories";
import { useExactAlarmPermission } from "@/features/routine/model/notifications/use-exact-alarm-permission";
import { useNotificationPermission } from "@/features/routine/model/notifications/use-notification-permission";
import { useDayOccurrences } from "@/features/routine/model/occurrences/use-day-occurrences";
import { useDoneEarlyOn } from "@/features/routine/model/occurrences/use-done-early-on";
import { useOccurrencesBetween } from "@/features/routine/model/occurrences/use-occurrences-between";
import { scheduleRules } from "@/features/routine/model/schedule/schedule-rules";
import { defaultSettings } from "@/features/routine/model/settings/settings-constants";
import { settingsRules } from "@/features/routine/model/settings/settings-rules";
import type { AppDay } from "@/features/routine/model/settings/settings-types";
import { useFirstWeekday } from "@/features/routine/model/settings/use-first-weekday";
import { useFrozenUntil } from "@/features/routine/model/settings/use-frozen-until";
import { useSaveTimeZone } from "@/features/routine/model/settings/use-save-time-zone";
import { useSettings } from "@/features/routine/model/settings/use-settings";
import { useTimeZone } from "@/features/routine/model/settings/use-time-zone";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { EmptyState } from "@/shared/components/empty-state";
import { Screen } from "@/shared/components/screen";
import { routes } from "@/shared/constants/routes";
import { weekOf } from "@/shared/utils/date-time";
import { readDeviceCalendar } from "@/shared/utils/device-calendar";
import { useNow } from "@/shared/utils/use-now";

export default function TodayScreen() {
  const { t } = useTranslation();
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd } = settings;
  const activitiesQuery = useActivities();
  const activities = activitiesQuery.data ?? [];
  const { data: categories = [] } = useCategories();
  const now = useNow();
  const today = scheduleRules.toAppDay({ moment: now, dayEnd });
  const { day: chosenDay } = useLocalSearchParams<{ day?: AppDay }>();
  const day = chosenDay ?? today;
  const showDay = (shown: AppDay) => router.setParams({ day: shown === today ? undefined : shown });
  const { data: occurrences = [] } = useDayOccurrences({ day });
  const { data: frozenUntil = null } = useFrozenUntil();
  const firstWeekday = useFirstWeekday();
  const week = weekOf(day, firstWeekday);
  const { data: weekOccurrences = [] } = useOccurrencesBetween({ first: week[0], last: week[week.length - 1] });
  const { data: doneEarly = [] } = useDoneEarlyOn({ day });
  const dayClock = settingsRules.clockOn({ ...settings, day });
  const timeParams = { frozenUntil, now, ...settings };
  const sections = scheduleRules.daySections({ ...timeParams, ...dayClock, activities, occurrences, day });
  const busyDays = scheduleRules.daysWithEntries({ ...timeParams, activities, occurrences: weekOccurrences, days: week });
  const entries = sections.flatMap((section) => section.entries);
  const lateCount = entries.filter(({ status }) => status === "late").length;
  const doneCount = entries.filter(({ status }) => status === "done").length;
  const skippedCount = entries.filter(({ status }) => status === "skipped").length;
  const totalCount = entries.filter(({ status }) => status !== "rescheduled").length;
  const entryActions = useRef<EntryActionsHandle>(null);
  const { data: permission } = useNotificationPermission();
  const { data: canUseExactAlarms = true } = useExactAlarmPermission();
  const { data: savedTimeZone = null } = useTimeZone();
  const saveTimeZone = useSaveTimeZone();
  const { timeZone } = readDeviceCalendar();
  const showsTimeZoneNotice = settingsRules.showsTimeZoneNotice({ saved: savedTimeZone, current: timeZone });

  return (
    <Screen hasTabBar className="gap-3.5">
      <BackgroundBubbles />
      <TodayHeader day={day} isToday={day === today} />
      <WeekStrip
        week={week}
        day={day}
        today={today}
        fullDotDays={busyDays}
        onSelect={showDay}
      />
      {showsTimeZoneNotice && <TimeZoneNotice onClose={() => saveTimeZone.mutate({ timeZone })} />}
      {permission && permission !== "allowed" && activities.length > 0 && <RemindersOffBanner permission={permission} />}
      {permission === "allowed" && !canUseExactAlarms && activities.length > 0 && <RemindersLateBanner />}
      {totalCount > 0 && (
        <DaySummary
          doneCount={doneCount}
          skippedCount={skippedCount}
          lateCount={lateCount}
          totalCount={totalCount}
        />
      )}
      {doneEarly.map((occurrence) => {
        const activity = activities.find(({ id }) => id === occurrence.activityId);

        return activity && <DoneEarlyNote key={occurrence.id} activity={activity} occurrence={occurrence} />;
      })}
      {activitiesQuery.isSuccess && activities.length === 0 && (
        <View className="flex-1 justify-center">
          <EmptyState
            icon="sun"
            title={t("today.emptyTitle")}
            description={t("today.emptyDescription")}
            action={{ label: t("tabs.add"), onPress: () => router.push(routes.newActivity) }}
          />
        </View>
      )}
      {activities.length > 0 && sections.length === 0 && (
        <View className="flex-1 justify-center">
          <EmptyState icon="calendar" title={t("today.emptyDayTitle")} />
        </View>
      )}
      {sections.map((section) => (
        <PeriodSection
          key={section.period}
          section={section}
          categories={categories}
          periodStarts={dayClock.periodStarts}
          day={day}
          today={today}
          onOpenEntry={(params) => entryActions.current?.open(params)}
        />
      ))}
      <EntryActionsSheet
        ref={entryActions}
        day={day}
        today={today}
        onGoToDay={showDay}
      />
    </Screen>
  );
}
