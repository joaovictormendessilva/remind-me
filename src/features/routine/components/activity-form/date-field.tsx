import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { Chip } from "@/shared/components/chip";
import { DatePicker } from "@/shared/components/date-picker";
import { ListRow } from "@/shared/components/list-row";
import { Sheet, SheetHandle } from "@/shared/components/sheet";
import { toLocalDate } from "@/shared/utils/date-time";

import type { AppDay } from "../../model/settings/settings-types";
import { useFirstWeekday } from "../../model/settings/use-first-weekday";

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
  lockedHint?: string;
};

export function DateField({ label, value, onChange, shortcut, minDate, optional = false, lockedHint }: DateFieldProps) {
  const { t, i18n } = useTranslation();
  const firstWeekday = useFirstWeekday();
  const sheet = useRef<SheetHandle>(null);
  const dateFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "short", day: "numeric", month: "short" });
  const isShortcut = value === shortcut.value;

  const shownValue = () => {
    if (isShortcut) {
      return shortcut.label;
    }

    return value ? dateFormat.format(toLocalDate(value)) : t("activityForm.choose");
  };

  const choose = (date: AppDay | null) => {
    onChange(date);
    sheet.current?.close();
  };

  if (lockedHint) return <ListRow title={label} description={lockedHint} value={shownValue()} />;

  return (
    <>
      <ListRow
        title={optional ? t("activityForm.optional", { label }) : label}
        value={shownValue()}
        onPress={() => sheet.current?.open()}
      />
      <Sheet ref={sheet} title={label}>
        <Chip label={shortcut.label} selected={isShortcut} onPress={() => choose(shortcut.value)} />
        <DatePicker value={value} onChange={choose} minDate={minDate} weekStartsOn={firstWeekday} />
      </Sheet>
    </>
  );
}
