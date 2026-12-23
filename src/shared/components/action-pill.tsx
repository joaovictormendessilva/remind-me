import { Pressable, View } from "react-native";

import { Icon, type IconName } from "./icon";
import { Text } from "./text";

type ActionPillProps = {
  icon: IconName;
  text: string;
  actionLabel: string;
  onPress: () => void;
};

export function ActionPill({ icon, text, actionLabel, onPress }: ActionPillProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="max-w-full flex-row items-center gap-2 self-start rounded-full bg-surface px-4 py-2.5 active:bg-pressed"
    >
      <Icon name={icon} size="sm" color="text-muted" />
      <View className="shrink">
        <Text variant="small" color="text-muted">
          {text}
        </Text>
      </View>
      <Text variant="small-strong" color="accent-ink">
        {actionLabel}
      </Text>
    </Pressable>
  );
}
