import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { StepHeader } from "@/shared/components/step-header";

import { dayTextContext } from "./day-text-context";
import { PeriodRows } from "./period-rows";

import type { Period } from "../../model/settings/settings-types";

type EditPeriodStepProps = {
  period: Period;
  isToday: boolean;
  disabled: boolean;
  onBack: () => void;
  onSave: (period: Period) => void;
};

export function EditPeriodStep({ period, isToday, disabled, onBack, onSave }: EditPeriodStepProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-4">
      <StepHeader title={t("today.editPeriodQuestion", { context: dayTextContext(isToday) })} onBack={onBack} />
      <PeriodRows current={period} disabled={disabled} onChoose={onSave} />
    </View>
  );
}
