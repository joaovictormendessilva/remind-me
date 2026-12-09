import { Pressable } from "react-native";

import { Icon, type IconName } from "./icon";

type HeaderButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
};

export function HeaderButton({ icon, label, onPress }: HeaderButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="size-11 items-center justify-center rounded-md bg-surface shadow-card active:bg-accent-soft dark:shadow-none"
    >
      <Icon name={icon} size="md" color="accent-ink" />
    </Pressable>
  );
}
