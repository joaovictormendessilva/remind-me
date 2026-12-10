import { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "./text";

type SummaryPillProps = {
  parts: ReactNode[];
};

export function SummaryPill({ parts }: SummaryPillProps) {
  return (
    <View className="min-h-7.5 max-w-full flex-row flex-wrap content-center items-center gap-x-2 self-start rounded-lg bg-surface px-3 py-0.5">
      {parts.map((part, index) => (
        <View key={index} className="flex-row items-center gap-2">
          {part}
          {index < parts.length - 1 && (
            <Text variant="small-strong" color="text-muted">
              ·
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}
