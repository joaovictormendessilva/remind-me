import { PropsWithChildren } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  hasTabBar?: boolean;
  className?: string;
}>;

export function Screen({ scroll = true, hasTabBar = false, className = "", children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const content = <View className={`flex-1 ${className}`}>{children}</View>;

  return (
    <View className="flex-1 bg-background">
      <View style={{ height: insets.top }} />
      {scroll ? (
        <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
      {!hasTabBar && <View style={{ height: insets.bottom }} />}
    </View>
  );
}
