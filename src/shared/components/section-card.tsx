import { PropsWithChildren } from "react";
import { Pressable, View } from "react-native";

import { Card } from "./card";
import { Text } from "./text";

type SectionCardProps = PropsWithChildren<{
  label: string;
  hint?: string;
  action?: { label: string; onPress: () => void };
}>;

export function SectionCard({ label, hint, action, children }: SectionCardProps) {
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
        {action && (
          <Pressable
            accessibilityRole="button"
            onPress={action.onPress}
            hitSlop={8}
            className="-mx-2 rounded-md px-2 py-1 active:bg-pressed"
          >
            <Text variant="small-strong" color="accent-ink">
              {action.label}
            </Text>
          </Pressable>
        )}
      </View>
      {children}
    </Card>
  );
}
