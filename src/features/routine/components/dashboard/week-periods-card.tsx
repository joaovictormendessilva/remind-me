import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { Divider } from "@/shared/components/divider";
import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

import type { PeriodCount } from "../../model/week-summary/week-summary-types";
import { periodLooks } from "../period-looks";

type WeekPeriodsCardProps = {
  periods: PeriodCount[];
};

export function WeekPeriodsCard({ periods }: WeekPeriodsCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <View className="flex-row items-center justify-between">
        <Text variant="body-strong">{t("dashboard.byPeriod")}</Text>
        <Text variant="caption" color="text-muted">
          {t("dashboard.byPeriodHint")}
        </Text>
      </View>
      <View>
        {periods.map(({ period, doneOnTime, done, counted }, index) => (
          <Fragment key={period}>
            {index > 0 && <Divider />}
            <View className="gap-2 py-2">
              <View className="flex-row items-center gap-2.5">
                <Icon name={periodLooks[period].icon} size="md" color={periodLooks[period].tone} />
                <View className="flex-1">
                  <Text variant="body">{t(`periods.${period}`)}</Text>
                </View>
                <Text variant="small-strong" color="text-muted">
                  {counted > 0 ? t("dashboard.periodCount", { doneOnTime, counted }) : t("dashboard.nothingPlanned")}
                </Text>
              </View>
              {counted > 0 && (
                <View className="h-2.5 flex-row overflow-hidden rounded-full bg-background">
                  <View className="bg-accent" style={{ width: `${(doneOnTime / counted) * 100}%` }} />
                  <View className="bg-accent opacity-40" style={{ width: `${((done - doneOnTime) / counted) * 100}%` }} />
                </View>
              )}
            </View>
          </Fragment>
        ))}
      </View>
    </Card>
  );
}
