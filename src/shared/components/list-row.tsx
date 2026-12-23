import { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { Icon, IconName } from "./icon";
import { Text } from "./text";

type ListRowProps = {
  title: string;
  description?: string;
  icon?: IconName;
  leading?: ReactNode;
  value?: string;
  hasChevron?: boolean;
  disabled?: boolean;
  checked?: boolean;
  onPress?: () => void;
};

export function ListRow({
  title,
  description,
  icon,
  leading,
  value,
  hasChevron = true,
  disabled = false,
  checked,
  onPress,
}: ListRowProps) {
  const className = "-mx-2 min-h-12 flex-row items-center gap-3 rounded-md px-2 py-2";

  const body = (
    <>
      {icon && <Icon name={icon} size="md" color="accent-ink" />}
      {leading}
      <View className="flex-1 gap-0.5">
        <Text variant="body">{title}</Text>
        {description && (
          <Text variant="small" color="text-muted">
            {description}
          </Text>
        )}
      </View>
      {value && (
        <Text variant="small" color="text-muted">
          {value}
        </Text>
      )}
      {onPress && hasChevron && <Icon name="chevron-right" size="sm" color="text-muted" />}
    </>
  );

  if (!onPress) {
    return <View className={className}>{body}</View>;
  }

  return (
    <Pressable
      accessibilityRole={checked === undefined ? "button" : "checkbox"}
      accessibilityState={{ disabled, checked }}
      disabled={disabled}
      onPress={onPress}
      className={`${className} active:bg-pressed ${disabled ? "opacity-50" : ""}`}
    >
      {body}
    </Pressable>
  );
}
