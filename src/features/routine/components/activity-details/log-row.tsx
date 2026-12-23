import { View } from "react-native";

import { LabelChip } from "@/shared/components/label-chip";
import { Text } from "@/shared/components/text";
import type { CalendarDate } from "@/shared/utils/date-time";
import { useFormatShortDate } from "@/shared/utils/use-format-short-date";

type LogRowProps = {
  day: CalendarDate;
  title: string;
  detail: string;
};

export function LogRow({ day, title, detail }: LogRowProps) {
  const formatShortDate = useFormatShortDate();

  return (
    <View className="flex-row items-center gap-3 py-2.5">
      <LabelChip label={formatShortDate(day)} />
      <View className="flex-1 gap-1">
        <Text variant="body">{title}</Text>
        <Text variant="small" color="text-muted">
          {detail}
        </Text>
      </View>
    </View>
  );
}
