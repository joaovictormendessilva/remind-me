import { Pressable, View } from "react-native";

import { Icon, IconName } from "./icon";
import { Text } from "./text";

type ListRowProps = {
  title: string;
  description?: string;
  icon?: IconName;
  value?: string;
  onPress?: () => void;
};

export function ListRow({ title, description, icon, value, onPress }: ListRowProps) {
  const className = "-mx-2 min-h-12 flex-row items-center gap-3 rounded-md px-2 py-2";

  const body = (
    <>
      {icon && <Icon name={icon} size="md" color="accent-ink" />}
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
      {onPress && <Icon name="chevron-right" size="sm" color="text-muted" />}
    </>
  );

  if (!onPress) {
    return <View className={className}>{body}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`${className} active:bg-accent-soft`}
    >
      {body}
    </Pressable>
  );
}
