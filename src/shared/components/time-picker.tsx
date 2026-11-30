import { useCalendars } from "expo-localization";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { ClockTime, padTwoDigits, parseClockTime, toClockTime } from "@/shared/utils/date-time";

import { Text } from "./text";

const itemHeight = 48;
const itemsAboveAndBelow = 2;
const wheelHeight = itemHeight * (itemsAboveAndBelow * 2 + 1);
/** After the finger leaves, the wheel keeps moving for this time. */
const glideSeconds = 0.15;
const snapAnimation = { duration: 220, easing: Easing.out(Easing.cubic) };
/** Smaller than the sheet's, so a drag on the wheel moves the wheel, not the sheet. */
const dragStartDistance: [number, number] = [-4, 4];
/** Rows above and below the center, from the edge in. They cover the numbers with the sheet color. */
const fadeRows = [
  { distance: 2, opacity: 0.75 },
  { distance: 1, opacity: 0.5 },
] as const;

const buildMinuteOptions = (minuteStep: number, current: number) => {
  const options = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, index) => index * minuteStep);

  return options.includes(current) ? options : [...options, current].sort((a, b) => a - b);
};

const clamp = (value: number, min: number, max: number) => {
  "worklet";
  return Math.min(max, Math.max(min, value));
};

type TimePickerProps = {
  value: ClockTime;
  onChange: (time: ClockTime) => void;
  /** Minutes between options. If the value is not on a step, it is still shown. */
  minuteStep?: number;
  /** Defaults to the device setting. */
  uses24HourClock?: boolean;
};

export function TimePicker({ value, onChange, minuteStep = 5, uses24HourClock }: TimePickerProps) {
  const { t } = useTranslation();
  const [calendar] = useCalendars();
  const is24Hour = uses24HourClock ?? calendar.uses24hourClock ?? true;
  const { hours, minutes } = parseClockTime(value);
  const [minuteOptions] = useState(() => buildMinuteOptions(minuteStep, minutes));

  const isPm = hours >= 12;
  const hourOptions = is24Hour
    ? Array.from({ length: 24 }, (_, hour) => hour)
    : Array.from({ length: 12 }, (_, index) => (index === 0 ? 12 : index));
  const hourLabels = hourOptions.map((hour) => (is24Hour ? padTwoDigits(hour) : String(hour)));
  const hourIndex = is24Hour ? hours : hours % 12;

  const changeHour = (index: number) => {
    const hour = is24Hour ? index : index + (isPm ? 12 : 0);
    onChange(toClockTime({ hours: hour, minutes }));
  };

  const changeMinute = (index: number) => onChange(toClockTime({ hours, minutes: minuteOptions[index] }));

  const changePeriod = (index: number) => onChange(toClockTime({ hours: (hours % 12) + (index === 1 ? 12 : 0), minutes }));

  const wheelWidth = is24Hour ? 88 : 72;

  return (
    <View className="flex-row items-center justify-center gap-2" style={{ height: wheelHeight }}>
      <View
        className="absolute inset-x-0 rounded-md bg-accent-soft"
        style={{ top: itemHeight * itemsAboveAndBelow, height: itemHeight }}
      />
      <Wheel
        labels={hourLabels}
        selectedIndex={hourIndex}
        onSelect={changeHour}
        accessibilityLabel={t("timePicker.hour")}
        width={wheelWidth}
      />
      <Text variant="display" color="accent-ink">
        :
      </Text>
      <Wheel
        labels={minuteOptions.map(padTwoDigits)}
        selectedIndex={minuteOptions.indexOf(minutes)}
        onSelect={changeMinute}
        accessibilityLabel={t("timePicker.minute")}
        width={wheelWidth}
      />
      {!is24Hour && (
        <Wheel
          labels={[t("timePicker.am"), t("timePicker.pm")]}
          selectedIndex={isPm ? 1 : 0}
          onSelect={changePeriod}
          accessibilityLabel={t("timePicker.period")}
          width={wheelWidth}
        />
      )}
      {fadeRows.map(({ distance, opacity }) =>
        [-distance, distance].map((offset) => (
          <View
            key={offset}
            pointerEvents="none"
            className="absolute inset-x-0 bg-surface"
            style={{ top: itemHeight * (itemsAboveAndBelow + offset), height: itemHeight, opacity }}
          />
        )),
      )}
    </View>
  );
}

type WheelProps = {
  labels: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  accessibilityLabel: string;
  width: number;
};

function Wheel({ labels, selectedIndex, onSelect, accessibilityLabel, width }: WheelProps) {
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
