import { Pressable, View } from "react-native";

import { Icon, IconName } from "./icon";
import { Text } from "./text";

const variants = {
  primary: { container: "bg-accent", content: "on-accent" },
  secondary: { container: "bg-accent-soft", content: "accent-ink" },
  plain: { container: "bg-transparent", content: "accent-ink" },
  danger: { container: "bg-danger", content: "on-accent" },
  "danger-plain": { container: "bg-transparent", content: "danger" },
} as const;

const sizes = {
  md: "min-h-11 rounded-md px-4",
  lg: "min-h-12 rounded-full px-6",
} as const;

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  icon?: IconName;
  expand?: boolean;
  disabled?: boolean;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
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
      className={`flex-row items-center justify-center gap-2 ${sizes[size]} ${container} ${expand ? "flex-1" : ""} active:opacity-70 ${disabled ? "opacity-50" : ""}`}
    >
      {icon && <Icon name={icon} size="md" color={content} />}
      <View className="shrink">
        <Text variant="body-strong" color={content} align="center">
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
