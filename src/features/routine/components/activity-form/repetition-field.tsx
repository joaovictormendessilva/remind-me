import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import { Icon } from "@/shared/components/icon";
import { SegmentedControl } from "@/shared/components/segmented-control";
import { Text } from "@/shared/components/text";

import type { ActivityFormValues } from "./activity-form-types";
import { DateField } from "./date-field";
import { FieldError } from "./field-error";
import { WeekdayField } from "./weekday-field";

import { repeatKinds } from "../../model/activities/activity-constants";
import type { AppDay } from "../../model/settings/settings-types";

type RepetitionFieldProps = {
  today: AppDay;
  isEditing: boolean;
};

export function RepetitionField({ today, isEditing }: RepetitionFieldProps) {
  const { t } = useTranslation();
  const { control, formState } = useFormContext<ActivityFormValues>();
  const repeatKind = useController({ control, name: "repeatKind" });
  const date = useController({ control, name: "date" });
  const startOn = useController({ control, name: "startOn" });
  const endOn = useController({ control, name: "endOn" });
  const kind = repeatKind.field.value;
  const todayShortcut = { label: t("activityForm.today"), value: today };
  const savedStartOn = formState.defaultValues?.startOn;
  const isStartLocked = isEditing && !!savedStartOn && savedStartOn <= today;
  const shownKinds = isEditing ? repeatKinds.filter((item) => item !== "once") : repeatKinds;

  return (
    <>
      {isEditing && kind === "once" ? (
        <View className="flex-row items-center gap-2">
          <Icon name="lock" size="sm" color="text-muted" />
          <View className="flex-1">
            <Text variant="small" color="text-muted">
              {t("activityForm.onceLocked")}
            </Text>
          </View>
        </View>
      ) : (
        <>
          <SegmentedControl
            options={shownKinds.map((item) => ({ value: item, label: t(`activityForm.repeat.${item}`) }))}
            value={kind}
            onChange={repeatKind.field.onChange}
          />
          <FieldError field="repeatKind" />
        </>
      )}

      {kind === "weekdays" && (
        <>
          <WeekdayField />
          <FieldError field="weekdays" />
        </>
      )}

      {kind && <Divider tight />}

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
            lockedHint={isStartLocked ? t("activityForm.startLocked") : undefined}
          />
          <FieldError field="startOn" />
          <DateField
            label={t("activityForm.endOn")}
            shortcut={{ label: t("activityForm.noEnd"), value: null }}
            value={endOn.field.value}
            onChange={endOn.field.onChange}
            minDate={startOn.field.value !== null && startOn.field.value > today ? startOn.field.value : today}
            optional
          />
          <FieldError field="endOn" />
        </>
      )}
    </>
  );
}
