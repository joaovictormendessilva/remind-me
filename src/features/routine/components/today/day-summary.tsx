import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

type DaySummaryProps = {
  doneCount: number;
  skippedCount: number;
  lateCount: number;
  totalCount: number;
};

export function DaySummary({ doneCount, skippedCount, lateCount, totalCount }: DaySummaryProps) {
  const { t } = useTranslation();
  const parts = [
    doneCount > 0 && (
      <View key="done" className="flex-row items-center gap-1">
        <Icon name="check" size="sm" color="done-ink" />
        <Text variant="small-strong" color="text-muted">
          {t("today.doneCount", { count: doneCount })}
        </Text>
      </View>
    ),
    skippedCount > 0 && (
      <View key="skipped" className="flex-row items-center gap-1">
        <Icon name="skip-forward" size="sm" color="text-muted" />
        <Text variant="small-strong" color="text-muted">
          {t("today.skippedCount", { count: skippedCount })}
        </Text>
      </View>
    ),
    lateCount > 0 && (
      <View key="late" className="flex-row items-center gap-1">
        <Icon name="clock-alert" size="sm" color="late-ink" />
        <Text variant="small-strong" color="late-ink">
          {t("today.lateCount", { count: lateCount })}
        </Text>
      </View>
    ),
    <Text key="total" variant="small-strong" color="text-muted">
      {t("today.totalCount", { count: totalCount })}
    </Text>,
  ].filter(Boolean);

  return (
    <View className="h-7.5 flex-row items-center gap-2 self-start rounded-full bg-surface px-3">
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <Text variant="small-strong" color="text-muted">
              ·
            </Text>
          )}
          {part}
        </Fragment>
      ))}
    </View>
  );
}
