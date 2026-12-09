import { Pressable } from "react-native";

import { Icon } from "./icon";
import { Text } from "./text";

type BackButtonProps = {
  label: string;
  onPress: () => void;
};

export function BackButton({ label, onPress }: BackButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      className="-mx-2 flex-row items-center gap-1 self-start rounded-md px-2 py-1 active:bg-pressed"
    >
      <Icon name="chevron-left" size="sm" color="accent-ink" />
      <Text variant="body-strong" color="accent-ink">
        {label}
      </Text>
    </Pressable>
  );
}
