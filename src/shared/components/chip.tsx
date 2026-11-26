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
  onPress?: () => void;
};

export function Chip({ label, icon, selected = false, disabled = false, onPress }: ChipProps) {
  const { container, content } = states[selected ? "selected" : "normal"];
  const className = `h-9 flex-row items-center gap-1.5 self-start rounded-sm px-3 ${container}`;

  const body = (
    <>
      {icon && <Icon name={icon} size="sm" color={content} />}
      <Text variant="small-strong" color={content}>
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
      className={className}
      style={({ pressed }) => ({ opacity: disabled ? 0.5 : pressed ? 0.8 : 1 })}
    >
      {body}
    </Pressable>
  );
}
