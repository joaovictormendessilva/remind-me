import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/shared/components/button";
import { StepHeader } from "@/shared/components/step-header";
import { Text } from "@/shared/components/text";
import { TimePicker } from "@/shared/components/time-picker/time-picker";
import type { ClockTime } from "@/shared/utils/date-time";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { dayTextContext } from "./day-text-context";

import type { Activity } from "../../model/activities/activity-types";

type EditTimeStepProps = {
  activity: Activity;
  time: ClockTime;
  isToday: boolean;
  disabled: boolean;
  onBack: () => void;
  onSave: (time: ClockTime) => void;
};

export function EditTimeStep({ activity, time: currentTime, isToday, disabled, onBack, onSave }: EditTimeStepProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const [time, setTime] = useState(currentTime);
  const { repeat, timing } = activity;
  const otherDaysTime = repeat.kind !== "once" && timing.kind === "time" ? timing.time : null;

  return (
    <View className="gap-4">
      <StepHeader title={t("today.editTimeQuestion", { context: dayTextContext(isToday) })} onBack={onBack} />
      <TimePicker value={time} onChange={setTime} />
      <View className="gap-2">
        <Button
          label={t("today.saveAt", { time: formatTime(time) })}
          disabled={disabled || time === currentTime}
          onPress={() => onSave(time)}
        />
        {otherDaysTime && (
          <Text variant="small" color="text-muted" align="center">
            {t("today.otherDaysAt", { time: formatTime(otherDaysTime) })}
          </Text>
        )}
      </View>
    </View>
  );
}
