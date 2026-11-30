import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Chip } from "@/shared/components/chip";

import type { Period } from "../routine-types";
import type { ActivityFormValues } from "./activity-form-types";
import { FieldError } from "./field-error";
import { TimeField } from "./time-field";

const periods: Period[] = ["morning", "afternoon", "evening"];

export function TimingField() {
  const { t } = useTranslation();
  const { control } = useFormContext<ActivityFormValues>();
  const timingKind = useController({ control, name: "timingKind" });
  const period = useController({ control, name: "period" });

  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap gap-2">
        <Chip
          label={t("activityForm.atTime")}
          icon="clock"
          selected={timingKind.field.value === "time"}
          onPress={() => timingKind.field.onChange("time")}
        />
        <Chip
          label={t("activityForm.inPeriod")}
          icon="sun"
          selected={timingKind.field.value === "period"}
          onPress={() => timingKind.field.onChange("period")}
        />
      </View>
      <FieldError field="timingKind" />

      {timingKind.field.value === "time" && <TimeField />}

      {timingKind.field.value === "period" && (
        <View className="flex-row flex-wrap gap-2">
          {periods.map((item) => (
            <Chip
              key={item}
              label={t(`periods.${item}`)}
              selected={period.field.value === item}
              onPress={() => period.field.onChange(item)}
            />
          ))}
        </View>
      )}
      {timingKind.field.value === "period" && <FieldError field="period" />}
    </View>
  );
}
