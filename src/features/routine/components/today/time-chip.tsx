import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@/shared/components/text";
import { useFormatTime } from "@/shared/utils/use-format-time";

import type { ActivityTiming } from "../../model/activities/activity-types";

type TimeChipProps = {
  timing: ActivityTiming;
  isFaded?: boolean;
};

export function TimeChip({ timing, isFaded = false }: TimeChipProps) {
  const { t } = useTranslation();
  const formatTime = useFormatTime();

  return (
    <View className="h-7.5 min-w-[58px] items-center justify-center rounded-sm bg-background px-2">
      <Text variant="small-strong" color={isFaded ? "text-muted" : "title-ink"}>
        {timing.kind === "time" ? formatTime(timing.time) : t(`periods.${timing.period}`)}
      </Text>
    </View>
  );
}
