import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Button } from "@/shared/components/button";
import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { TimePicker } from "@/shared/components/time-picker/time-picker";
import { clockTimeOf, type ClockTime } from "@/shared/utils/date-time";
import { useFormatTime } from "@/shared/utils/use-format-time";
import { useNow } from "@/shared/utils/use-now";

import { occurrenceRules } from "../../model/occurrences/occurrence-rules";
import type { DayEntry } from "../../model/schedule/schedule-rules";
import { defaultSettings } from "../../model/settings/settings-constants";
import type { AppDay } from "../../model/settings/settings-types";
import { useSettings } from "../../model/settings/use-settings";

type DoneTimeStepProps = {
  entry: DayEntry;
  day: AppDay;
  disabled: boolean;
  onBack: () => void;
  onConfirm: (time: ClockTime) => void;
};

export function DoneTimeStep({ entry, day, disabled, onBack, onConfirm }: DoneTimeStepProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const now = useNow();
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd } = settings;
  const [time, setTime] = useState(() => occurrenceRules.firstDoneTime({ timing: entry.timing, day, now, dayEnd }));
  const isFuture = occurrenceRules.isFutureTime({ day, time, now, dayEnd });

  return (
    <View className="gap-4">
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        hitSlop={8}
        className="-mx-2 flex-row items-center gap-1 self-start rounded-md px-2 py-1 active:bg-pressed"
      >
        <Icon name="chevron-left" size="sm" color="accent-ink" />
        <Text variant="body-strong" color="accent-ink">
          {t("today.back")}
        </Text>
      </Pressable>
      <Text variant="body-strong" color="title-ink">
        {t("today.doneTimeQuestion")}
      </Text>
      <TimePicker value={time} onChange={setTime} minuteStep={1} />
      <View className="gap-2">
        <Button
          label={t("today.confirmAt", { time: formatTime(time) })}
          disabled={disabled || isFuture}
          onPress={() => onConfirm(time)}
        />
        {isFuture && (
          <Text variant="small-strong" color="late-ink" align="center">
            {t("today.chooseUntil", { time: formatTime(clockTimeOf(now)) })}
          </Text>
        )}
      </View>
    </View>
  );
}
