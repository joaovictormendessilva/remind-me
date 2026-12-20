import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/shared/components/button";
import { StepHeader } from "@/shared/components/step-header";
import { Text } from "@/shared/components/text";
import { TimePicker } from "@/shared/components/time-picker/time-picker";
import { useFormatDay } from "@/shared/utils/use-format-day";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { dayTextContext } from "./day-text-context";
import { PeriodRows } from "./period-rows";

import type { NewTiming } from "../../model/occurrences/occurrence-actions";
import type { DayEntry } from "../../model/schedule/schedule-rules";
import type { AppDay } from "../../model/settings/settings-types";

type RescheduleTimeStepProps = {
  entry: DayEntry;
  toDay: AppDay;
  isTaken: boolean;
  isToday: boolean;
  disabled: boolean;
  onBack: () => void;
  onTimeChange: () => void;
  onMove: (timing: NewTiming) => void;
  onSkipInstead: () => void;
};

export function RescheduleTimeStep({ entry, toDay, isTaken, isToday, disabled, onBack, onTimeChange, onMove, onSkipInstead }: RescheduleTimeStepProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const formatDay = useFormatDay();
  const { timing } = entry;
  const [time, setTime] = useState(timing.kind === "time" ? timing.time : "");
  const dayName = formatDay(toDay);
  const name = entry.activity.name;
  const takenMessage =
    timing.kind === "time"
      ? t("today.sameTimeTaken", { day: dayName, name, time: formatTime(time) })
      : t("today.samePeriodTaken", { day: dayName, name });

  return (
    <View className="gap-4">
      {timing.kind === "time" ? (
        <>
          <StepHeader title={t("today.rescheduleTimeQuestion", { day: dayName })} onBack={onBack} />
          <TimePicker
            value={time}
            onChange={(value) => {
              setTime(value);
              onTimeChange();
            }}
          />
          <Button
            label={t("today.moveTo", { day: dayName, time: formatTime(time) })}
            disabled={disabled}
            onPress={() => onMove({ kind: "time", time })}
          />
        </>
      ) : (
        <>
          <StepHeader title={t("today.reschedulePeriodQuestion", { day: dayName })} onBack={onBack} />
          <PeriodRows disabled={disabled} onChoose={(period) => onMove({ kind: "period", period })} />
        </>
      )}
      {isTaken && (
        <View className="gap-2">
          <Text variant="small-strong" color="late-ink" align="center">
            {takenMessage}
          </Text>
          <Button label={t("today.skipInstead", { context: dayTextContext(isToday) })} variant="secondary" disabled={disabled} onPress={onSkipInstead} />
        </View>
      )}
    </View>
  );
}
