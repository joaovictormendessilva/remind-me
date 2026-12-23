import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { BackButton } from "@/shared/components/back-button";
import { BackgroundBubbles } from "@/shared/components/background-bubbles";
import { Card } from "@/shared/components/card";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { Screen } from "@/shared/components/screen";
import { Text } from "@/shared/components/text";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { DayTimeSheet, DayTimeSheetHandle } from "./day-time-sheet";
import { PeriodCard } from "./period-card";

import { defaultSettings, periods } from "../../model/settings/settings-constants";
import { useSettings } from "../../model/settings/use-settings";

type DayPeriodsProps = {
  onBack: () => void;
};

export function DayPeriods({ onBack }: DayPeriodsProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();
  const { data: settings = defaultSettings } = useSettings();
  const timeSheet = useRef<DayTimeSheetHandle>(null);

  return (
    <Screen hasTabBar className="gap-4">
      <BackgroundBubbles />
      <BackButton label={t("tabs.settings")} onPress={onBack} />
      <PageHeader label={t("settings.routine")} labelIcon="clock" title={t("settings.dayPeriods")} />
      {periods.map((period) => (
        <PeriodCard key={period} period={period} settings={settings} onChoose={(field) => timeSheet.current?.open({ field })} />
      ))}
      <Card>
        <ListRow
          title={t("dayPeriods.dayEnd")}
          description={t("dayPeriods.dayEndHint")}
          value={formatTime(settings.dayEnd)}
          onPress={() => timeSheet.current?.open({ field: { kind: "dayEnd" } })}
        />
      </Card>
      <Text variant="caption" color="text-muted">
        {t("dayPeriods.fromTodayOn")}
      </Text>
      <DayTimeSheet ref={timeSheet} settings={settings} />
    </Screen>
  );
}
