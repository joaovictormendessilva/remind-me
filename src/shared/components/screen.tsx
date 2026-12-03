import { PropsWithChildren, ReactNode, Ref, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, ScrollViewInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { floatingTabBarHeight } from "@/shared/constants/layout";

import { FloatingFooter } from "./floating-footer";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  hasTabBar?: boolean;
  className?: string;
  scrollRef?: Ref<ScrollViewInstance>;
  footer?: ReactNode;
}>;

export function Screen({ scroll = true, hasTabBar = false, className = "", scrollRef, footer, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);
  const tabBarSpace = hasTabBar ? floatingTabBarHeight + insets.bottom : insets.bottom;
  const bottomSpace = footer ? footerHeight : tabBarSpace;
  const content = (
    <>
      <View className={`flex-1 ${className}`}>{children}</View>
      <View style={{ height: bottomSpace }} />
    </>
  );

  return (
    <KeyboardAvoidingView behavior="padding" enabled={Boolean(footer) && Platform.OS === "ios"} className="flex-1 bg-background">
      <View className="flex-1">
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
        {footer && (
          <FloatingFooter className="px-5" onHeightChange={setFooterHeight}>
            {footer}
          </FloatingFooter>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
