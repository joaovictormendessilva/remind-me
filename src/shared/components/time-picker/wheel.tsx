import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { Text } from "../text";

export const itemHeight = 48;
export const itemsAboveAndBelow = 2;
export const wheelHeight = itemHeight * (itemsAboveAndBelow * 2 + 1);
/** After the finger leaves, the wheel keeps moving for this time. */
const glideSeconds = 0.15;
const snapAnimation = { duration: 220, easing: Easing.out(Easing.cubic) };
/** Smaller than the sheet's, so a drag on the wheel moves the wheel, not the sheet. */
const dragStartDistance: [number, number] = [-4, 4];
const clamp = (value: number, min: number, max: number) => {
  "worklet";
  return Math.min(max, Math.max(min, value));
};

type WheelProps = {
  labels: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  accessibilityLabel: string;
  width: number;
};

export function Wheel({ labels, selectedIndex, onSelect, accessibilityLabel, width }: WheelProps) {
  const lastIndex = labels.length - 1;
  const scrollY = useSharedValue(selectedIndex * itemHeight);
  const scrollYAtDragStart = useSharedValue(0);
  const lastSelectedIndex = useRef(selectedIndex);

  useEffect(() => {
    if (selectedIndex === lastSelectedIndex.current) {
      return;
    }

    lastSelectedIndex.current = selectedIndex;
    scrollY.set(withTiming(selectedIndex * itemHeight, snapAnimation));
  }, [selectedIndex, scrollY]);

  const finishScroll = (index: number) => {
    lastSelectedIndex.current = index;

    if (index !== selectedIndex) {
      onSelect(index);
    }
  };

  const pan = usePanGesture({
    activeOffsetY: dragStartDistance,
    onActivate: () => {
      cancelAnimation(scrollY);
      scrollYAtDragStart.set(scrollY.get());
    },
    onUpdate: (event) => {
      scrollY.set(clamp(scrollYAtDragStart.get() - event.translationY, 0, lastIndex * itemHeight));
    },
    onDeactivate: (event) => {
      const projected = scrollY.get() - event.velocityY * glideSeconds;
      const index = clamp(Math.round(projected / itemHeight), 0, lastIndex);
      scrollY.set(withTiming(index * itemHeight, snapAnimation));
      scheduleOnRN(finishScroll, index);
    },
  });

  const columnStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: itemHeight * itemsAboveAndBelow - scrollY.get() }],
  }));

  const moveBy = (amount: number) => {
    const index = clamp(selectedIndex + amount, 0, lastIndex);

    if (index !== selectedIndex) {
      onSelect(index);
    }
  };

  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: labels[selectedIndex] }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => moveBy(event.nativeEvent.actionName === "increment" ? 1 : -1)}
        style={[styles.wheel, { width }]}
      >
        <Animated.View style={columnStyle}>
          {labels.map((label) => (
            <View key={label} style={styles.item}>
              <Text variant="display" color="accent-ink">
                {label}
              </Text>
            </View>
          ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wheel: { height: wheelHeight, overflow: "hidden" },
  item: { height: itemHeight, alignItems: "center", justifyContent: "center" },
});
