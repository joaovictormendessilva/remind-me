import { useCalendars } from "expo-localization";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Chip } from "@/shared/components/chip";
import { anyDateOnWeekday, WeekdayIndex, weekdaysStartingOn } from "@/shared/utils/date-time";

import type { ActivityFormValues } from "./activity-form-types";

export function WeekdayField() {
  const { i18n } = useTranslation();
  const [calendar] = useCalendars();
  const { control, setValue } = useFormContext<ActivityFormValues>();
  const weekdays = useWatch({ control, name: "weekdays" });
  const firstWeekday = ((calendar.firstWeekday ?? 1) - 1) as WeekdayIndex;
  const weekdayFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "short" });

  const toggle = (weekday: WeekdayIndex) => {
    const next = weekdays.includes(weekday)
      ? weekdays.filter((item) => item !== weekday)
      : [...weekdays, weekday].sort((a, b) => a - b);
    setValue("weekdays", next, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <View className="flex-row gap-1.5">
      {weekdaysStartingOn(firstWeekday).map((weekday) => (
        <Chip
          key={weekday}
          label={weekdayFormat.format(anyDateOnWeekday(weekday)).replace(".", "")}
          expand
          selected={weekdays.includes(weekday)}
          onPress={() => toggle(weekday)}
        />
      ))}
    </View>
  );
}
