import { PropsWithChildren, ReactNode, Ref } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, ScrollViewInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  hasTabBar?: boolean;
  className?: string;
  scrollRef?: Ref<ScrollViewInstance>;
  footer?: ReactNode;
}>;

export function Screen({ scroll = true, hasTabBar = false, className = "", scrollRef, footer, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const content = <View className={`flex-1 ${className}`}>{children}</View>;

  return (
    <KeyboardAvoidingView behavior="padding" enabled={Boolean(footer) && Platform.OS === "ios"} className="flex-1 bg-background">
      <View style={{ height: insets.top }} />
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
      {footer && <View className="bg-background px-5 pb-3 pt-3">{footer}</View>}
      {!hasTabBar && <View style={{ height: insets.bottom }} />}
    </KeyboardAvoidingView>
  );
}
