import { Fragment, ReactNode } from "react";
import { View } from "react-native";

import { Text } from "./text";

type SummaryPillProps = {
  parts: ReactNode[];
};

export function SummaryPill({ parts }: SummaryPillProps) {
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
