import { Pressable } from "react-native";

import { Text } from "./text";

type ToggleCircleProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
};

export function ToggleCircle({ label, selected, onPress, accessibilityLabel }: ToggleCircleProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={`size-10 items-center justify-center rounded-full border-[1.5px] ${selected ? "border-accent bg-accent-soft active:opacity-70" : "border-background bg-background active:bg-accent-soft"}`}
    >
      <Text variant="small-strong" color={selected ? "accent-ink" : "text-muted"}>
        {label}
      </Text>
    </Pressable>
  );
}
