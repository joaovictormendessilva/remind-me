import { View } from "react-native";

import { Text } from "./text";

type LabelChipProps = {
  label: string;
  isFaded?: boolean;
};

export function LabelChip({ label, isFaded = false }: LabelChipProps) {
  return (
    <View className="h-7.5 min-w-[58px] items-center justify-center rounded-sm bg-background px-2">
      <Text variant="small-strong" color={isFaded ? "text-muted" : "title-ink"}>
        {label}
      </Text>
    </View>
  );
}
