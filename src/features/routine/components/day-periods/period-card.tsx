import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { Divider } from "@/shared/components/divider";
import { Icon } from "@/shared/components/icon";
import { ListRow } from "@/shared/components/list-row";
import { useFormatTime } from "@/shared/utils/use-format-time";

import type { DayTimeField } from "../../model/day-periods/day-periods-types";
import type { Period, Settings } from "../../model/settings/settings-types";
import { periodLooks } from "../period-looks";
import { usePeriodRange } from "../use-period-range";

type PeriodCardProps = {
  period: Period;
  settings: Settings;
  onChoose: (field: DayTimeField) => void;
};

export function PeriodCard({ period, settings, onChoose }: PeriodCardProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const { periodStarts, periodAlerts } = settings;
  const periodRange = usePeriodRange({ periodStarts });
  const look = periodLooks[period];

  return (
    <Card>
      <View>
        <ListRow
          leading={
            <View className={`size-10 items-center justify-center rounded-icon ${look.head}`}>
              <Icon name={look.icon} size="md" color={look.tone} />
            </View>
          }
          title={t(`periods.${period}`)}
          value={periodRange(period)}
        />
        <Divider />
        <ListRow
          title={t("dayPeriods.start")}
          value={formatTime(periodStarts[period])}
          onPress={() => onChoose({ kind: "start", period })}
        />
        <Divider />
        <ListRow
          title={t("dayPeriods.alert")}
          value={formatTime(periodAlerts[period])}
          onPress={() => onChoose({ kind: "alert", period })}
        />
      </View>
    </Card>
  );
}
