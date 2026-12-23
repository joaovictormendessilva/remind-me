import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ToggleCircle } from "@/shared/components/toggle-circle";
import { anyDateOnWeekday, WeekdayIndex, weekdaysStartingOn } from "@/shared/utils/date-time";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";
import { useFormatWeekdayLetter } from "@/shared/utils/use-format-weekday-letter";

import type { ActivityFormValues } from "./activity-form-types";

export function WeekdayField() {
  const { i18n } = useTranslation();
  const { firstWeekday } = useDeviceCalendar();
  const { control, setValue } = useFormContext<ActivityFormValues>();
  const weekdays = useWatch({ control, name: "weekdays" });
  const formatWeekdayLetter = useFormatWeekdayLetter();
  const nameFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "long" });

  const toggle = (weekday: WeekdayIndex) => {
    const next = weekdays.includes(weekday)
      ? weekdays.filter((item) => item !== weekday)
      : [...weekdays, weekday].sort((a, b) => a - b);
    setValue("weekdays", next, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <View className="flex-row justify-between">
      {weekdaysStartingOn(firstWeekday).map((weekday) => (
        <ToggleCircle
          key={weekday}
          label={formatWeekdayLetter(anyDateOnWeekday(weekday))}
          accessibilityLabel={nameFormat.format(anyDateOnWeekday(weekday))}
          selected={weekdays.includes(weekday)}
          onPress={() => toggle(weekday)}
        />
      ))}
    </View>
  );
}
