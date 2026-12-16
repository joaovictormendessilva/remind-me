import { Pressable, View } from "react-native";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

type NoticeProps = {
  icon: IconName;
  title: string;
  description: string;
  closeLabel?: string;
  onClose?: () => void;
};

export function Notice({ icon, title, description, closeLabel, onClose }: NoticeProps) {
  return (
    <View className={`flex-row items-center gap-3 rounded-lg bg-surface py-1.5 pl-4 ${onClose ? "pr-1.5" : "pr-4"}`}>
      <Icon name={icon} size="sm" color="text-muted" />
      <View className="flex-1 gap-0.5 py-1.5">
        <Text variant="small-strong">{title}</Text>
        <Text variant="small" color="text-muted">
          {description}
        </Text>
      </View>
      {onClose && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          onPress={onClose}
          className="size-11 items-center justify-center rounded-md active:bg-pressed"
        >
          <Icon name="x" size="sm" color="text-muted" />
        </Pressable>
      )}
    </View>
  );
}
