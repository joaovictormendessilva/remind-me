import { Pressable, View } from "react-native";

import { Icon, IconName } from "./icon";
import { Text } from "./text";

const states = {
  normal: { container: "bg-accent-soft", content: "accent-ink" },
  selected: { container: "bg-accent", content: "on-accent" },
} as const;

const touchSlop = { top: 4, bottom: 4, left: 4, right: 4 };

type ChipProps = {
  label: string;
  icon?: IconName;
  selected?: boolean;
  disabled?: boolean;
  expand?: boolean;
  onPress?: () => void;
};

export function Chip({ label, icon, selected = false, disabled = false, expand = false, onPress }: ChipProps) {
  const { container, content } = states[selected ? "selected" : "normal"];
  const size = expand ? "flex-1 justify-center px-1" : "self-start px-3";
  const className = `h-9 flex-row items-center gap-1.5 rounded-sm ${size} ${container}`;

  const body = (
    <>
      {icon && <Icon name={icon} size="sm" color={content} />}
      <Text variant="small-strong" color={content} numberOfLines={1}>
        {label}
      </Text>
    </>
  );

  if (!onPress) {
    return <View className={className}>{body}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={touchSlop}
      className={`${className} active:opacity-70 ${disabled ? "opacity-50" : ""}`}
    >
      {body}
    </Pressable>
  );
}
