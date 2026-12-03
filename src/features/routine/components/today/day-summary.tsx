import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";

type DaySummaryProps = {
  lateCount: number;
  totalCount: number;
};

export function DaySummary({ lateCount, totalCount }: DaySummaryProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row flex-wrap gap-2">
      {lateCount > 0 && (
        <View className="h-7.5 flex-row items-center gap-1.5 rounded-full bg-late-soft px-3">
          <Icon name="clock-alert" size="sm" color="late-ink" />
          <Text variant="small-strong" color="late-ink">
            {t("today.lateCount", { count: lateCount })}
          </Text>
        </View>
      )}
      <View className="h-7.5 flex-row items-center rounded-full bg-surface px-3">
        <Text variant="small-strong" color="text-muted">
          {t("today.totalCount", { count: totalCount })}
        </Text>
      </View>
    </View>
  );
}
