import { useCalendars } from "expo-localization";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import {
  addMonths,
  CalendarDate,
  daysInMonth,
  isSameYearMonth,
  todayCalendarDate,
  toCalendarDate,
  toLocalDate,
  weekdayOf,
  WeekdayIndex,
  YearMonth,
  yearMonthOf,
} from "@/shared/utils/date-time";

import { Chip } from "./chip";
import { Icon, IconName } from "./icon";
import { Text } from "./text";

const weeksShown = 6;
const daysPerWeek = 7;
/** November 2026 starts on a Sunday, so day `1 + weekday` is that weekday. */
const monthStartingOnSunday = { year: 2026, month: 11 } as const satisfies YearMonth;

type DayState = "normal" | "today" | "selected" | "disabled";

const dayContainerClasses = {
  normal: "active:bg-accent-soft",
  today: "border-[1.5px] border-accent active:bg-accent-soft",
  selected: "bg-accent active:opacity-70",
  disabled: "opacity-40 active:opacity-40",
} as const satisfies Record<DayState, string>;

const dayTextColors = {
  normal: "text",
  today: "accent-ink",
  selected: "on-accent",
  disabled: "text-muted",
} as const;

const touchSlop = { top: 4, bottom: 4, left: 4, right: 4 };

type DateFormats = {
  monthFormat: Intl.DateTimeFormat;
  weekdayFormat: Intl.DateTimeFormat;
  dayLabelFormat: Intl.DateTimeFormat;
  shortDateFormat: Intl.DateTimeFormat;
};

/** Creating an `Intl.DateTimeFormat` is slow, so each language creates them once. */
const dateFormatsByLanguage = new Map<string, DateFormats>();

const getDateFormats = (language: string) => {
  const savedFormats = dateFormatsByLanguage.get(language);

  if (savedFormats) {
    return savedFormats;
  }

  const formats = {
    monthFormat: new Intl.DateTimeFormat(language, { month: "long", year: "numeric" }),
    weekdayFormat: new Intl.DateTimeFormat(language, { weekday: "narrow" }),
    dayLabelFormat: new Intl.DateTimeFormat(language, { weekday: "long", day: "numeric", month: "long" }),
    shortDateFormat: new Intl.DateTimeFormat(language, { day: "numeric", month: "short" }),
  };
  dateFormatsByLanguage.set(language, formats);

  return formats;
};

type DatePickerProps = {
  value: CalendarDate | null;
  onChange: (date: CalendarDate) => void;
  minDate?: CalendarDate;
  maxDate?: CalendarDate;
  /** Defaults to the device setting. */
  weekStartsOn?: WeekdayIndex;
};

export function DatePicker({ value, onChange, minDate, maxDate, weekStartsOn }: DatePickerProps) {
  const { t, i18n } = useTranslation();
  const [calendar] = useCalendars();
  const [visibleMonth, setVisibleMonth] = useState(() => yearMonthOf(value ?? minDate ?? todayCalendarDate()));
  const today = todayCalendarDate();
  const firstWeekday = weekStartsOn ?? (((calendar.firstWeekday ?? 1) - 1) as WeekdayIndex);

  const previousMonth = addMonths({ month: visibleMonth, amount: -1 });
  const nextMonth = addMonths({ month: visibleMonth, amount: 1 });
  const canGoBack = !minDate || toCalendarDate({ ...previousMonth, day: daysInMonth(previousMonth) }) >= minDate;
  const canGoForward = !maxDate || toCalendarDate({ ...nextMonth, day: 1 }) <= maxDate;
  const isCurrentMonth = isSameYearMonth(visibleMonth, yearMonthOf(today));

  const { monthFormat, weekdayFormat, dayLabelFormat, shortDateFormat } = getDateFormats(i18n.language);
  const monthTitle = capitalize(monthFormat.format(toLocalDate(toCalendarDate({ ...visibleMonth, day: 1 }))));

  const weekdayLabels = Array.from({ length: daysPerWeek }, (_, offset) => {
    const weekday = (firstWeekday + offset) % daysPerWeek;

    return weekdayFormat.format(toLocalDate(toCalendarDate({ ...monthStartingOnSunday, day: 1 + weekday })));
  });

  const weeks = buildWeeks(visibleMonth, firstWeekday);

  const getDayState = (date: CalendarDate): DayState => {
    if ((minDate && date < minDate) || (maxDate && date > maxDate)) {
      return "disabled";
    }

    if (date === value) {
      return "selected";
    }

    return date === today ? "today" : "normal";
  };

  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-2">
        <View className="flex-1 gap-0.5">
          <Text variant="body-strong">{monthTitle}</Text>
          {minDate && (
            <Text variant="caption" color="text-muted">
              {t("datePicker.availableFrom", { date: shortDateFormat.format(toLocalDate(minDate)) })}
            </Text>
          )}
        </View>
        {!isCurrentMonth && (!minDate || today >= minDate) && (
          <Chip label={t("datePicker.today")} onPress={() => setVisibleMonth(yearMonthOf(today))} />
        )}
        <MonthButton
          icon="chevron-left"
          label={t("datePicker.previousMonth")}
          disabled={!canGoBack}
          onPress={() => setVisibleMonth(previousMonth)}
        />
        <MonthButton
          icon="chevron-right"
          label={t("datePicker.nextMonth")}
          disabled={!canGoForward}
          onPress={() => setVisibleMonth(nextMonth)}
        />
      </View>

      <View className="gap-1">
        <View className="flex-row">
          {weekdayLabels.map((label, index) => (
            <View key={index} className="h-6 flex-1 items-center justify-center">
              <Text variant="caption" color="text-muted">
                {label}
              </Text>
            </View>
          ))}
        </View>

        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} className="flex-row">
            {week.map((day, dayIndex) => {
              if (day === null) {
                return <View key={dayIndex} className="h-12 flex-1" />;
              }

              const date = toCalendarDate({ ...visibleMonth, day });
              const state = getDayState(date);
              const label = dayLabelFormat.format(toLocalDate(date));

              return (
                <View key={dayIndex} className="h-12 flex-1 items-center justify-center">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={date === today ? `${label}, ${t("datePicker.today")}` : label}
                    accessibilityState={{ selected: state === "selected", disabled: state === "disabled" }}
                    disabled={state === "disabled"}
                    onPress={() => onChange(date)}
                    className={`size-11 items-center justify-center rounded-[22px] ${dayContainerClasses[state]}`}
                  >
                    <Text
                      variant={state === "selected" || state === "today" ? "body-strong" : "body"}
                      color={dayTextColors[state]}
                    >
                      {day}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

type MonthButtonProps = {
  icon: IconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
};

function MonthButton({ icon, label, disabled, onPress }: MonthButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={touchSlop}
      className={`size-9 items-center justify-center rounded-sm bg-accent-soft active:opacity-70 ${disabled ? "opacity-50" : ""}`}
    >
      <Icon name={icon} size="md" color="accent-ink" />
    </Pressable>
  );
}

/** Always six weeks, so the sheet keeps the same height from month to month. */
const buildWeeks = (month: YearMonth, firstWeekday: WeekdayIndex) => {
  const emptyDaysBefore = (weekdayOf(toCalendarDate({ ...month, day: 1 })) - firstWeekday + daysPerWeek) % daysPerWeek;
  const totalDays = daysInMonth(month);

  return Array.from({ length: weeksShown }, (_, week) =>
    Array.from({ length: daysPerWeek }, (_, weekday) => {
      const day = week * daysPerWeek + weekday - emptyDaysBefore + 1;

      return day >= 1 && day <= totalDays ? day : null;
    }),
  );
};

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);
