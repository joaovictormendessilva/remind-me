import { Pressable } from "react-native";

import { Icon, type IconName } from "./icon";

type HeaderButtonProps = {
  icon: IconName;
  label: string;
  disabled?: boolean;
  onPress: () => void;
};

export function HeaderButton({ icon, label, disabled = false, onPress }: HeaderButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`size-11 items-center justify-center rounded-md bg-surface shadow-card active:bg-accent-soft dark:shadow-none ${disabled ? "opacity-40" : ""}`}
    >
      <Icon name={icon} size="md" color="accent-ink" />
    </Pressable>
  );
}
