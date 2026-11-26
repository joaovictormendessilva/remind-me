import { View } from "react-native";

import { Button } from "./button";
import { Icon, IconName } from "./icon";
import { Text } from "./text";

type EmptyStateProps = {
  icon: IconName;
  title: string;
  description?: string;
  action?: { label: string; onPress: () => void };
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <View className="items-center gap-3 px-8 py-6">
      <View className="size-14 items-center justify-center rounded-icon bg-accent-soft">
        <Icon name={icon} size="lg" color="accent-ink" />
      </View>
      <Text variant="title" align="center">
        {title}
      </Text>
      {description && (
        <Text variant="body" color="text-muted" align="center">
          {description}
        </Text>
      )}
      {action && (
        <View className="pt-2">
          <Button label={action.label} onPress={action.onPress} />
        </View>
      )}
    </View>
  );
}
