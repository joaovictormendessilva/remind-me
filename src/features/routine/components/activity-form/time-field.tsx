import { useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/components/button";
import { ListRow } from "@/shared/components/list-row";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { TimePicker } from "@/shared/components/time-picker/time-picker";
import { ClockTime, parseClockTime, toClockTime } from "@/shared/utils/date-time";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";

import type { ActivityFormValues } from "./activity-form-types";
import { FieldError } from "./field-error";

const minuteStep = 5;

const nextRoundTime = () => {
  const now = new Date();
  const minutes = Math.ceil(now.getMinutes() / minuteStep) * minuteStep;

  return toClockTime({ hours: (now.getHours() + Math.floor(minutes / 60)) % 24, minutes: minutes % 60 });
};

export function TimeField() {
  const { t, i18n } = useTranslation();
  const { uses24HourClock } = useDeviceCalendar();
  const { control, setValue } = useFormContext<ActivityFormValues>();
  const time = useWatch({ control, name: "time" });
  const sheet = useRef<SheetHandle>(null);
  const [draft, setDraft] = useState<ClockTime>(() => time ?? nextRoundTime());

  const timeFormat = new Intl.DateTimeFormat(i18n.language, {
    hour: "numeric",
    minute: "2-digit",
    hour12: !uses24HourClock,
  });

  const formatTime = (value: ClockTime) => {
    const { hours, minutes } = parseClockTime(value);
    const today = new Date();
    today.setHours(hours, minutes, 0, 0);

    return timeFormat.format(today);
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
      <ListRow title={t("activityForm.time")} value={time ? formatTime(time) : t("activityForm.choose")} onPress={open} />
      <FieldError field="time" />
      <Sheet ref={sheet} title={t("activityForm.time")}>
        <TimePicker value={draft} onChange={setDraft} minuteStep={minuteStep} />
        <Button label={t("activityForm.done")} onPress={confirm} />
      </Sheet>
    </>
  );
}
