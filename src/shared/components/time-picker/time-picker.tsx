import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ClockTime, padTwoDigits, parseClockTime, toClockTime } from "@/shared/utils/date-time";
import { useDeviceCalendar } from "@/shared/utils/use-device-calendar";

import { itemHeight, itemsAboveAndBelow, Wheel, wheelHeight } from "./wheel";

import { Text } from "../text";

/** Rows above and below the center, from the edge in. They cover the numbers with the sheet color. */
const fadeRows = [
  { distance: 2, opacity: 0.75 },
  { distance: 1, opacity: 0.5 },
] as const;

type MinuteOptionsParams = {
  minuteStep: number;
  currentMinute: number;
};

const buildMinuteOptions = ({ minuteStep, currentMinute }: MinuteOptionsParams) => {
  const options = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, index) => index * minuteStep);

  return options.includes(currentMinute) ? options : [...options, currentMinute].sort((a, b) => a - b);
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
  const device = useDeviceCalendar();
  const is24Hour = uses24HourClock ?? device.uses24HourClock;
  const { hours, minutes } = parseClockTime(value);
  const [minuteOptions] = useState(() => buildMinuteOptions({ minuteStep, currentMinute: minutes }));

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
