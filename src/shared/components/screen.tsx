import { PropsWithChildren, Ref } from "react";
import { ScrollView, ScrollViewInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  hasTabBar?: boolean;
  className?: string;
  scrollRef?: Ref<ScrollViewInstance>;
}>;

export function Screen({ scroll = true, hasTabBar = false, className = "", scrollRef, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const content = <View className={`flex-1 ${className}`}>{children}</View>;

  return (
    <View className="flex-1 bg-background">
      <View style={{ height: insets.top }} />
      {scroll ? (
        <ScrollView ref={scrollRef} className="flex-1" keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
      {!hasTabBar && <View style={{ height: insets.bottom }} />}
    </View>
  );
}
