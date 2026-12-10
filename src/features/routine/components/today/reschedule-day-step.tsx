import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { DatePicker } from "@/shared/components/date-picker";
import { StepHeader } from "@/shared/components/step-header";
import { addDays } from "@/shared/utils/date-time";

import type { AppDay } from "../../model/settings/settings-types";

type RescheduleDayStepProps = {
  day: AppDay;
  onBack: () => void;
  onChoose: (toDay: AppDay) => void;
};

export function RescheduleDayStep({ day, onBack, onChoose }: RescheduleDayStepProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-4">
      <StepHeader title={t("today.rescheduleDayQuestion")} onBack={onBack} />
      <DatePicker value={null} onChange={onChoose} minDate={addDays(day, 1)} />
    </View>
  );
}
