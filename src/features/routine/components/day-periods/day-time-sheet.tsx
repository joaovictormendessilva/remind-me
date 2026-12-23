import { Ref, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/shared/components/button";
import { ErrorText } from "@/shared/components/error-text";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { useSnackbar } from "@/shared/components/snackbar";
import { TimePicker } from "@/shared/components/time-picker/time-picker";
import type { ClockTime } from "@/shared/utils/date-time";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { dayTimeStep } from "../../model/day-periods/day-periods-constants";
import { dayPeriodsRules } from "../../model/day-periods/day-periods-rules";
import type { DayTimeField } from "../../model/day-periods/day-periods-types";
import { useChangeDayTime } from "../../model/day-periods/use-change-day-time";
import type { Settings } from "../../model/settings/settings-types";

type OpenParams = {
  field: DayTimeField;
};

export type DayTimeSheetHandle = {
  open: (params: OpenParams) => void;
};

type DayTimeSheetProps = {
  ref?: Ref<DayTimeSheetHandle>;
  settings: Settings;
};

type Choice = {
  field: DayTimeField;
  time: ClockTime;
};

export function DayTimeSheet({ ref, settings }: DayTimeSheetProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const snackbar = useSnackbar();
  const changeTime = useChangeDayTime();
  const sheet = useRef<SheetHandle>(null);
  const [choice, setChoice] = useState<Choice | null>(null);

  useImperativeHandle(ref, () => ({
    open: ({ field }) => {
      changeTime.reset();
      setChoice({ field, time: dayPeriodsRules.timeOf({ settings, field }) });
      sheet.current?.open();
    },
  }));

  if (!choice) return <Sheet ref={sheet} />;

  const { field, time } = choice;
  const isAllowed = dayPeriodsRules.isInRange({ settings, field, time });
  const range = dayPeriodsRules.rangeOf({ settings, field });
  const title = field.kind === "dayEnd" ? t("dayPeriods.dayEnd") : t(`dayPeriods.${field.kind}Of`, { period: t(`periodNames.${field.period}`) });

  const save = () => {
    if (time === dayPeriodsRules.timeOf({ settings, field })) {
      sheet.current?.close();
      return;
    }

    changeTime.mutate(
      { field, time, now: new Date() },
      {
        onSuccess: ({ movedAlerts, periodAlerts }) => {
          sheet.current?.close();

          if (movedAlerts.length === 0) return;

          const messages = movedAlerts.map((period) =>
            t("dayPeriods.alertMoved", { period: t(`periodNames.${period}`), time: formatTime(periodAlerts[period]) }),
          );
          snackbar.show({ message: messages.join(" "), icon: "bell" });
        },
      },
    );
  };

  return (
    <Sheet ref={sheet} title={title}>
      <TimePicker value={time} onChange={(next) => setChoice({ field, time: next })} minuteStep={dayTimeStep} />
      <View className="gap-2">
        <Button label={t("dayPeriods.save")} disabled={!isAllowed || changeTime.isPending} onPress={save} />
        {!isAllowed && (
          <ErrorText message={t("dayPeriods.chooseBetween", { first: formatTime(range.first), last: formatTime(range.last) })} />
        )}
        {changeTime.isError && <ErrorText message={t("dayPeriods.saveError")} />}
      </View>
    </Sheet>
  );
}
