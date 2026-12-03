import { ComponentProps } from "react";
import { Pressable } from "react-native";

import { Icon, IconName } from "./icon";
import { Text } from "./text";

type TabButtonProps = Omit<ComponentProps<typeof Pressable>, "children" | "className" | "style"> & {
  label: string;
  icon: IconName;
  isFocused?: boolean;
};

export function TabButton({ label, icon, isFocused = false, ...props }: TabButtonProps) {
  const color = isFocused ? "accent-ink" : "text-muted";
  const background = isFocused ? "bg-accent-soft" : "active:bg-accent-soft";

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      className={`min-h-12 flex-1 items-center justify-center gap-0.5 rounded-lg py-1 ${background}`}
      style={undefined}
    >
      <Icon name={icon} size="lg" color={color} />
      <Text variant="caption" color={color} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
