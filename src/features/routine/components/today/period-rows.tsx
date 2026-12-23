import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ListRow } from "@/shared/components/list-row";

import { defaultSettings, periods } from "../../model/settings/settings-constants";
import type { Period } from "../../model/settings/settings-types";
import { useSettings } from "../../model/settings/use-settings";
import { periodLooks } from "../period-looks";
import { usePeriodRange } from "../use-period-range";

type PeriodRowsProps = {
  current?: Period;
  disabled: boolean;
  onChoose: (period: Period) => void;
};

export function PeriodRows({ current, disabled, onChoose }: PeriodRowsProps) {
  const { t } = useTranslation();
  const { data: settings = defaultSettings } = useSettings();
  const periodRange = usePeriodRange({ periodStarts: settings.periodStarts });

  return (
    <View>
      {periods.map((period) => (
        <ListRow
          key={period}
          icon={periodLooks[period].icon}
          title={t(`periods.${period}`)}
          description={periodRange(period)}
          value={period === current ? t("today.currentPeriod") : undefined}
          hasChevron={false}
          disabled={disabled || period === current}
          onPress={() => onChoose(period)}
        />
      ))}
    </View>
  );
}
