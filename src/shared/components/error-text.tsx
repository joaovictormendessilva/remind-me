import { View } from "react-native";

import { Icon } from "./icon";
import { Text } from "./text";

type ErrorTextProps = {
  message: string;
};

export function ErrorText({ message }: ErrorTextProps) {
  return (
    <View accessibilityLiveRegion="polite" className="flex-row items-center gap-1.5">
      <Icon name="circle-alert" size="sm" color="danger" />
      <View className="shrink">
        <Text variant="small-strong" color="danger">
          {message}
        </Text>
      </View>
    </View>
  );
}
