import { useCalendars } from "expo-localization";
import { useController, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Chip } from "@/shared/components/chip";
import { toCalendarDate, toLocalDate, WeekdayIndex } from "@/shared/utils/date-time";

import type { ActivityRepeat } from "../activity-types";
import type { AppDay } from "../routine-types";
import type { ActivityFormValues } from "./activity-form-types";
import { DateField } from "./date-field";

const repeatKinds: ActivityRepeat["kind"][] = ["once", "daily", "weekdays"];
const daysPerWeek = 7;
/** November 2026 starts on a Sunday, so day `1 + weekday` is that weekday. */
const monthStartingOnSunday = { year: 2026, month: 11 };

type RepeatFieldProps = {
  today: AppDay;
};

export function RepeatField({ today }: RepeatFieldProps) {
  const { t } = useTranslation();
  const { control } = useFormContext<ActivityFormValues>();
  const repeatKind = useController({ control, name: "repeatKind" });
  const date = useController({ control, name: "date" });
  const startOn = useController({ control, name: "startOn" });
  const endOn = useController({ control, name: "endOn" });
  const kind = repeatKind.field.value;
  const todayShortcut = { label: t("activityForm.today"), value: today };

  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap gap-2">
        {repeatKinds.map((item) => (
          <Chip
            key={item}
            label={t(`activityForm.repeat.${item}`)}
            selected={kind === item}
            onPress={() => repeatKind.field.onChange(item)}
          />
        ))}
      </View>

      {kind === "weekdays" && <WeekdayChips />}

      {kind === "once" && (
        <DateField
          label={t("activityForm.date")}
          shortcut={todayShortcut}
          value={date.field.value}
          onChange={date.field.onChange}
          minDate={today}
        />
      )}

      {(kind === "daily" || kind === "weekdays") && (
        <>
          <DateField
            label={t("activityForm.startOn")}
            shortcut={todayShortcut}
            value={startOn.field.value}
            onChange={startOn.field.onChange}
            minDate={today}
          />
          <DateField
            label={t("activityForm.endOn")}
            shortcut={{ label: t("activityForm.noEnd"), value: null }}
            value={endOn.field.value}
            onChange={endOn.field.onChange}
            minDate={startOn.field.value ?? today}
          />
        </>
      )}
    </View>
  );
}

function WeekdayChips() {
  const { i18n } = useTranslation();
  const [calendar] = useCalendars();
  const { control, setValue } = useFormContext<ActivityFormValues>();
  const weekdays = useWatch({ control, name: "weekdays" });
  const firstWeekday = (calendar.firstWeekday ?? 1) - 1;
  const weekdayFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "short" });

  const orderedWeekdays = Array.from(
    { length: daysPerWeek },
    (_, offset) => ((firstWeekday + offset) % daysPerWeek) as WeekdayIndex,
  );

  const toggle = (weekday: WeekdayIndex) => {
    const next = weekdays.includes(weekday)
      ? weekdays.filter((item) => item !== weekday)
      : [...weekdays, weekday].sort((a, b) => a - b);
    setValue("weekdays", next, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <View className="flex-row gap-1.5">
      {orderedWeekdays.map((weekday) => {
        const label = weekdayFormat.format(toLocalDate(toCalendarDate({ ...monthStartingOnSunday, day: 1 + weekday })));

        return (
          <Chip
            key={weekday}
            label={label.replace(".", "")}
            expand
            selected={weekdays.includes(weekday)}
            onPress={() => toggle(weekday)}
          />
        );
      })}
    </View>
  );
}
