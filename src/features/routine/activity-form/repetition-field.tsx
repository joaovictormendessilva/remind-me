import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { SegmentedControl } from "@/shared/components/segmented-control";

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
    <>
      <SegmentedControl
        options={repeatKinds.map((item) => ({ value: item, label: t(`activityForm.repeat.${item}`) }))}
        value={kind}
        onChange={repeatKind.field.onChange}
      />
      <FieldError field="repeatKind" />

      {kind === "weekdays" && (
        <>
          <WeekdayField />
          <FieldError field="weekdays" />
        </>
      )}

      {kind && <View className="h-px bg-background" />}

      {kind === "once" && (
        <>
          <DateField
            label={t("activityForm.date")}
            shortcut={todayShortcut}
            value={date.field.value}
            onChange={date.field.onChange}
            minDate={today}
          />
          <FieldError field="date" />
        </>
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
    </>
  );
}
