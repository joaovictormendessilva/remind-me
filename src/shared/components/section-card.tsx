import { PropsWithChildren } from "react";
import { View } from "react-native";

import { Card } from "./card";
import { Text } from "./text";

type SectionCardProps = PropsWithChildren<{
  label: string;
  hint?: string;
}>;

export function SectionCard({ label, hint, children }: SectionCardProps) {
  return (
    <Card>
      <View className="flex-row flex-wrap items-center justify-between gap-x-2">
        <Text variant="small-strong" color="text-muted">
          {label}
        </Text>
        {hint && (
          <Text variant="caption" color="text-muted">
            {hint}
          </Text>
        )}
      </View>
      {children}
    </Card>
  );
}
