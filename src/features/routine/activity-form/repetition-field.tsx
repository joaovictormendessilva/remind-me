import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Chip } from "@/shared/components/chip";

import type { ActivityRepeat } from "../activity-types";
import type { AppDay } from "../routine-types";
import type { ActivityFormValues } from "./activity-form-types";
import { DateField } from "./date-field";
import { FieldError } from "./field-error";
import { WeekdayField } from "./weekday-field";

const repeatKinds: ActivityRepeat["kind"][] = ["once", "daily", "weekdays"];

type RepetitionFieldProps = {
  today: AppDay;
};

export function RepetitionField({ today }: RepetitionFieldProps) {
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
      <FieldError field="repeatKind" />

      {kind === "weekdays" && (
        <>
          <WeekdayField />
          <FieldError field="weekdays" />
        </>
      )}

      {kind === "once" && (
        <DateField
          label={t("activityForm.date")}
          shortcut={todayShortcut}
          value={date.field.value}
          onChange={date.field.onChange}
          minDate={today}
        />
      )}
      {kind === "once" && <FieldError field="date" />}

      {(kind === "daily" || kind === "weekdays") && (
        <>
          <DateField
            label={t("activityForm.startOn")}
            shortcut={todayShortcut}
            value={startOn.field.value}
            onChange={startOn.field.onChange}
            minDate={today}
          />
          <FieldError field="startOn" />
          <DateField
            label={t("activityForm.endOn")}
            shortcut={{ label: t("activityForm.noEnd"), value: null }}
            value={endOn.field.value}
            onChange={endOn.field.onChange}
            minDate={startOn.field.value ?? today}
            optional
          />
          <FieldError field="endOn" />
        </>
      )}
    </View>
  );
}
