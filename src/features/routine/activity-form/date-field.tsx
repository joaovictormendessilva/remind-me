import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Chip } from "@/shared/components/chip";
import { DatePicker } from "@/shared/components/date-picker";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { Text } from "@/shared/components/text";
import { toLocalDate } from "@/shared/utils/date-time";

import type { AppDay } from "../routine-types";

type DateShortcut = {
  label: string;
  value: AppDay | null;
};

type DateFieldProps = {
  label: string;
  value: AppDay | null;
  onChange: (date: AppDay | null) => void;
  shortcut: DateShortcut;
  minDate: AppDay;
  optional?: boolean;
};

export function DateField({ label, value, onChange, shortcut, minDate, optional = false }: DateFieldProps) {
  const { t, i18n } = useTranslation();
  const sheet = useRef<SheetHandle>(null);
  const dateFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "short", day: "numeric", month: "short" });
  const isShortcut = value === shortcut.value;
  const hasOtherDate = value !== null && !isShortcut;

  const choose = (date: AppDay) => {
    onChange(date);
    sheet.current?.close();
  };

  return (
    <View className="min-h-11 flex-row items-center gap-2">
      <View className="flex-1">
        <Text variant="body">{optional ? t("activityForm.optional", { label }) : label}</Text>
      </View>
      <Chip label={shortcut.label} selected={isShortcut} onPress={() => onChange(shortcut.value)} />
      <Chip
        label={hasOtherDate ? dateFormat.format(toLocalDate(value)) : t("activityForm.otherDate")}
        icon="calendar"
        selected={hasOtherDate}
        onPress={() => sheet.current?.open()}
      />

      <Sheet ref={sheet} title={label}>
        <DatePicker value={value} onChange={choose} minDate={minDate} />
      </Sheet>
    </View>
  );
}
