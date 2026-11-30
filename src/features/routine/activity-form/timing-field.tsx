import { useCalendars } from "expo-localization";
import { useRef, useState } from "react";
import { useController, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/shared/components/button";
import { Chip } from "@/shared/components/chip";
import { ListRow } from "@/shared/components/list-row";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { TimePicker } from "@/shared/components/time-picker";
import { ClockTime, parseClockTime, toClockTime } from "@/shared/utils/date-time";

import type { Period } from "../routine-types";
import type { ActivityFormValues } from "./activity-form-types";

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

      {timingKind.field.value === "time" && <TimeRow />}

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
    </View>
  );
}

function TimeRow() {
  const { t, i18n } = useTranslation();
  const [calendar] = useCalendars();
  const { control, setValue } = useFormContext<ActivityFormValues>();
  const time = useWatch({ control, name: "time" });
  const sheet = useRef<SheetHandle>(null);
  const [draft, setDraft] = useState<ClockTime>(() => time ?? nextRoundTime());

  const timeFormat = new Intl.DateTimeFormat(i18n.language, {
    hour: "numeric",
    minute: "2-digit",
    hour12: !(calendar.uses24hourClock ?? true),
  });

  const formatTime = (value: ClockTime) => {
    const { hours, minutes } = parseClockTime(value);

    return timeFormat.format(new Date(2026, 0, 1, hours, minutes));
  };

  const open = () => {
    setDraft(time ?? nextRoundTime());
    sheet.current?.open();
  };

  const confirm = () => {
    setValue("time", draft, { shouldDirty: true, shouldValidate: true });
    sheet.current?.close();
  };

  return (
    <>
      <ListRow
        title={t("activityForm.time")}
        value={time ? formatTime(time) : t("activityForm.choose")}
        onPress={open}
      />
      <Sheet ref={sheet} title={t("activityForm.time")}>
        <TimePicker value={draft} onChange={setDraft} />
        <Button label={t("activityForm.done")} onPress={confirm} />
      </Sheet>
    </>
  );
}

const nextRoundTime = () => {
  const now = new Date();
  const minutes = Math.ceil(now.getMinutes() / 5) * 5;

  return toClockTime({ hours: (now.getHours() + Math.floor(minutes / 60)) % 24, minutes: minutes % 60 });
};
