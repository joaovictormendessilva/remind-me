import { router } from "expo-router";
import { useState } from "react";

import { MonthGrid } from "@/features/routine/components/calendar/month-grid";
import { MonthHeader } from "@/features/routine/components/calendar/month-header";
import { useActivities } from "@/features/routine/model/activities/use-activities";
import { useCategories } from "@/features/routine/model/categories/use-categories";
import { useOccurrencesBetween } from "@/features/routine/model/occurrences/use-occurrences-between";
import { scheduleRules } from "@/features/routine/model/schedule/schedule-rules";
import { defaultSettings } from "@/features/routine/model/settings/settings-constants";
import { useFrozenUntil } from "@/features/routine/model/settings/use-frozen-until";
import { useSettings } from "@/features/routine/model/settings/use-settings";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { Screen } from "@/shared/components/screen";
import { routes } from "@/shared/constants/routes";
import { monthWeeks, type YearMonth, yearMonthOf } from "@/shared/utils/date-time";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";
import { useNow } from "@/shared/utils/use-now";

export default function CalendarScreen() {
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd, periodStarts } = settings;
  const { data: activities = [] } = useActivities();
  const { data: categories = [] } = useCategories();
  const { data: frozenUntil = null } = useFrozenUntil();
  const { firstWeekday } = useDeviceCalendar();
  const now = useNow();
  const today = scheduleRules.toAppDay({ moment: now, dayEnd });
  const [chosenMonth, setChosenMonth] = useState<YearMonth | null>(null);
  const month = chosenMonth ?? yearMonthOf(today);
  const weeks = monthWeeks({ month, firstWeekday });
  const days = weeks.flat().filter((day) => day !== null);
  const { data: occurrences = [] } = useOccurrencesBetween({ first: days[0], last: days[days.length - 1] });
  const categoriesByDay = scheduleRules.categoriesByDay({ frozenUntil, now, dayEnd, periodStarts, activities, occurrences, days });

  return (
    <Screen hasTabBar className="gap-3.5">
      <BackgroundBubbles />
      <MonthHeader month={month} onChange={setChosenMonth} />
      <MonthGrid
        weeks={weeks}
        today={today}
        firstWeekday={firstWeekday}
        categoriesByDay={categoriesByDay}
        categories={categories}
        onSelect={(day) => router.navigate({ pathname: routes.today, params: { day: day === today ? undefined : day } })}
      />
    </Screen>
  );
}
