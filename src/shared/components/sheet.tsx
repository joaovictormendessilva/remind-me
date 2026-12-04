import { PropsWithChildren, Ref, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, LayoutChangeEvent, Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { colors } from "@/shared/theme/colors";
import { useAppColorScheme } from "@/shared/theme/use-app-color-scheme";

import { Text } from "./text";

const openTiming = { duration: 260, easing: Easing.out(Easing.cubic) };
const closeTiming = { duration: 200, easing: Easing.in(Easing.cubic) };
const scrimOpacity = 0.4;
const dismissDistanceRatio = 0.3;
const dismissVelocity = 800;

export type SheetHandle = {
  open: () => void;
  close: () => void;
};

type SheetProps = PropsWithChildren<{
  ref?: Ref<SheetHandle>;
  title?: string;
  onClose?: () => void;
}>;

export function Sheet({ ref, title, onClose, children }: SheetProps) {
  const { t } = useTranslation();
  const scheme = useAppColorScheme();
  const { height: windowHeight } = useWindowDimensions();
  const screenInsets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const opening = useRef(false);
  const sheetHeight = useSharedValue(windowHeight);
  const translateY = useSharedValue(windowHeight);

  const handleHidden = () => {
    setVisible(false);
    onClose?.();
  };

  const animateClosed = () => {
    "worklet";
    translateY.set(
      withTiming(sheetHeight.get(), closeTiming, (finished) => {
        if (finished) {
          scheduleOnRN(handleHidden);
        }
      }),
    );
  };

  const animateOpen = (height: number) => {
    "worklet";
    sheetHeight.set(height);
    translateY.set(height);
    translateY.set(withTiming(0, openTiming));
  };

  const show = () => {
    opening.current = true;
    setVisible(true);
  };

  useImperativeHandle(ref, () => ({
    open: () => {
      if (!Keyboard.isVisible()) {
        show();
        return;
      }

      const subscription = Keyboard.addListener("keyboardDidHide", () => {
        subscription.remove();
        show();
      });
      Keyboard.dismiss();
    },
    close: animateClosed,
  }));

  const handleLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;

    if (opening.current) {
      opening.current = false;
      scheduleOnUI(animateOpen, height);
    } else {
      sheetHeight.set(height);
    }
  };

  const pan = usePanGesture({
    activeOffsetY: 8,
    onUpdate: (event) => {
      translateY.set(Math.max(0, event.translationY));
    },
    onDeactivate: (event) => {
      const draggedFar = event.translationY > sheetHeight.get() * dismissDistanceRatio;

      if (draggedFar || event.velocityY > dismissVelocity) {
        animateClosed();
      } else {
        translateY.set(withTiming(0, openTiming));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: scrimOpacity * (1 - Math.min(1, translateY.get() / sheetHeight.get())),
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={animateClosed}
    >
      <SafeAreaProvider>
        <GestureHandlerRootView style={styles.fill}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("sheet.close")}
            onPress={animateClosed}
            style={StyleSheet.absoluteFill}
          >
            <Animated.View style={[styles.fill, { backgroundColor: colors[scheme].scrim }, scrimStyle]} />
          </Pressable>

          <View pointerEvents="box-none" className="flex-1 justify-end">
            <GestureDetector gesture={pan}>
              <Animated.View style={sheetStyle} onLayout={handleLayout}>
                <SheetPanel title={title} screenBottomInset={screenInsets.bottom}>
                  {children}
                </SheetPanel>
              </Animated.View>
            </GestureDetector>
          </View>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </Modal>
  );
}

type SheetPanelProps = PropsWithChildren<{ title?: string; screenBottomInset: number }>;

function SheetPanel({ title, screenBottomInset, children }: SheetPanelProps) {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, screenBottomInset);

  return (
    <View
      accessibilityViewIsModal
      className="gap-4 rounded-t-xl bg-surface px-5 pt-2"
      style={{ paddingBottom: bottomInset + 16 }}
    >
      <View className="h-1 w-10 self-center rounded-sm bg-text-muted opacity-40" />
      {title && <Text variant="title">{title}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
