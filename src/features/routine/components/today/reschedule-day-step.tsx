import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { DatePicker } from "@/shared/components/date-picker";
import { StepHeader } from "@/shared/components/step-header";
import { addDays } from "@/shared/utils/date-time";

import type { AppDay } from "../../model/settings/settings-types";
import { useFirstWeekday } from "../../model/settings/use-first-weekday";

type RescheduleDayStepProps = {
  day: AppDay;
  today: AppDay;
  lastDay: AppDay | null;
  onBack: () => void;
  onChoose: (toDay: AppDay) => void;
};

export function RescheduleDayStep({ day, today, lastDay, onBack, onChoose }: RescheduleDayStepProps) {
  const { t } = useTranslation();
  const firstWeekday = useFirstWeekday();

  return (
    <View className="gap-4">
      <StepHeader title={t("today.rescheduleDayQuestion")} onBack={onBack} />
      <DatePicker
        value={null}
        onChange={onChoose}
        minDate={day === today ? addDays(today, 1) : today}
        maxDate={lastDay ?? undefined}
        excludedDate={day}
        weekStartsOn={firstWeekday}
      />
    </View>
  );
}
