import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ListRow } from "@/shared/components/list-row";
import { StepHeader } from "@/shared/components/step-header";

import { periodLooks } from "./period-looks";
import { usePeriodRange } from "./use-period-range";
import { defaultSettings, periods } from "../../model/settings/settings-constants";
import type { Period } from "../../model/settings/settings-types";
import { useSettings } from "../../model/settings/use-settings";

type EditPeriodStepProps = {
  period: Period;
  disabled: boolean;
  onBack: () => void;
  onSave: (period: Period) => void;
};

export function EditPeriodStep({ period: currentPeriod, disabled, onBack, onSave }: EditPeriodStepProps) {
  const { t } = useTranslation();
  const { data: settings = defaultSettings } = useSettings();
  const periodRange = usePeriodRange({ periodStarts: settings.periodStarts });

  return (
    <View className="gap-4">
      <StepHeader title={t("today.editPeriodQuestion")} onBack={onBack} />
      <View>
        {periods.map((period) => (
          <ListRow
            key={period}
            icon={periodLooks[period].icon}
            title={t(`periods.${period}`)}
            description={periodRange(period)}
            value={period === currentPeriod ? t("today.currentPeriod") : undefined}
            hasChevron={false}
            disabled={disabled || period === currentPeriod}
            onPress={() => onSave(period)}
          />
        ))}
      </View>
    </View>
  );
}
