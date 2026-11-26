import { Pressable } from "react-native";

import { Icon, IconName } from "./icon";
import { Text } from "./text";

const variants = {
  primary: { container: "bg-accent", content: "on-accent" },
  secondary: { container: "bg-accent-soft", content: "accent-ink" },
  plain: { container: "bg-transparent", content: "accent-ink" },
} as const;

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: keyof typeof variants;
  icon?: IconName;
  expand?: boolean;
  disabled?: boolean;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  expand = false,
  disabled = false,
}: ButtonProps) {
  const { container, content } = variants[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-11 flex-row items-center justify-center gap-2 rounded-md px-4 ${container} ${expand ? "flex-1" : ""}`}
      style={({ pressed }) => ({ opacity: disabled ? 0.5 : pressed ? 0.8 : 1 })}
    >
      {icon && <Icon name={icon} size="md" color={content} />}
      <Text variant="body-strong" color={content}>
        {label}
      </Text>
    </Pressable>
  );
}
