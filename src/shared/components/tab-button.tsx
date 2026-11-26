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
  const color = isFocused ? "accent" : "text-muted";

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      className="min-h-11 flex-1 items-center justify-center gap-1 rounded-md py-1 active:bg-accent-soft"
      style={undefined}
    >
      <Icon name={icon} size="lg" color={color} />
      <Text variant="caption" color={color} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
