import { PropsWithChildren } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { floatingFooterGap } from "@/shared/constants/layout";

type FloatingFooterProps = PropsWithChildren<{
  className?: string;
  bottomSpace?: number;
  onHeightChange?: (height: number) => void;
}>;

export function FloatingFooter({ className = "", bottomSpace = 0, onHeightChange, children }: FloatingFooterProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      className={`absolute inset-x-0 bottom-0 ${className}`}
      style={{ paddingBottom: insets.bottom + bottomSpace + floatingFooterGap }}
      onLayout={(event) => onHeightChange?.(event.nativeEvent.layout.height)}
    >
      {children}
    </View>
  );
}
