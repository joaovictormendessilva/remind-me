import { PropsWithChildren } from "react";
import { View } from "react-native";

export function Card({ children }: PropsWithChildren) {
  return (
    <View className="gap-3 rounded-lg bg-surface p-4 shadow-card dark:shadow-none">{children}</View>
  );
}
