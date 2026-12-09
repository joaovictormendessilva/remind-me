import { View } from "react-native";

export function BackgroundBubbles() {
  return (
    <View pointerEvents="none" className="absolute inset-x-0 top-0">
      <View className="absolute -right-[60px] -top-[110px] size-[220px] rounded-full bg-bubble-large" />
      <View className="absolute right-[90px] top-0 size-16 rounded-full bg-bubble-medium" />
      <View className="absolute right-7 top-20 size-[22px] rounded-full bg-bubble-small" />
    </View>
  );
}
