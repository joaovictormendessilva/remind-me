import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Chip } from "@/shared/components/chip";
import { StepHeader } from "@/shared/components/step-header";
import { Text } from "@/shared/components/text";
import type { ClockTime } from "@/shared/utils/date-time";
import { useNow } from "@/shared/utils/use-now";

import { postponeMinutes } from "../../model/occurrences/occurrence-constants";
import { occurrenceRules } from "../../model/occurrences/occurrence-rules";
import { defaultSettings } from "../../model/settings/settings-constants";
import type { AppDay } from "../../model/settings/settings-types";
import { useSettings } from "../../model/settings/use-settings";

export type PostponeChoice = {
  minutes: number;
  time: ClockTime;
};

type PostponeStepProps = {
  time: ClockTime;
  day: AppDay;
  disabled: boolean;
  onBack: () => void;
  onPostpone: (choice: PostponeChoice) => void;
};

export function PostponeStep({ time, day, disabled, onBack, onPostpone }: PostponeStepProps) {
  const { t } = useTranslation();
  const now = useNow();
  const { data: settings = defaultSettings } = useSettings();
  const { dayEnd } = settings;
  const choices = postponeMinutes.map((minutes) => ({
    minutes,
    newTime: occurrenceRules.postponeTime({ day, time, minutes, now, dayEnd }),
  }));
  const passesDayEnd = choices.some(({ newTime }) => newTime === null);

  return (
    <View className="gap-4">
      <StepHeader title={t("today.postponeQuestion")} onBack={onBack} />
      <View className="flex-row gap-2">
        {choices.map(({ minutes, newTime }) => (
          <Chip
            key={minutes}
            label={t("today.minutes", { count: minutes })}
            icon="alarm-clock"
            expand
            disabled={disabled || newTime === null}
            onPress={() => newTime && onPostpone({ minutes, time: newTime })}
          />
        ))}
      </View>
      {passesDayEnd && (
        <Text variant="small-strong" color="late-ink" align="center">
          {t("today.pastDayEndHint")}
        </Text>
      )}
    </View>
  );
}
