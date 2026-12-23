import { useTranslation } from "react-i18next";

import { anyDateOnWeekday, weekdaysStartingOn } from "@/shared/utils/date-time";

import { ChoiceRow } from "./choice-row";

import { defaultSettings, firstWeekdays } from "../../model/settings/settings-constants";
import { useFirstWeekday } from "../../model/settings/use-first-weekday";
import { useSaveFirstWeekday } from "../../model/settings/use-save-first-weekday";
import { useSettings } from "../../model/settings/use-settings";

export function FirstWeekdayRow() {
  const { t, i18n } = useTranslation();
  const { data: settings = defaultSettings } = useSettings();
  const weekdays = weekdaysStartingOn(useFirstWeekday());
  const saveFirstWeekday = useSaveFirstWeekday();
  const nameFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "long" });
  const [first, last] = [weekdays[0], weekdays[weekdays.length - 1]].map((weekday) => nameFormat.format(anyDateOnWeekday(weekday)));

  return (
    <ChoiceRow
      icon="calendar-days"
      title={t("settings.firstWeekday")}
      description={t(settings.firstWeekday === "auto" ? "settings.weekLikePhone" : "settings.weekRange", { first, last })}
      options={firstWeekdays.map((value) => ({ value, label: t(`settings.firstWeekdays.${value}`) }))}
      value={settings.firstWeekday}
      error={saveFirstWeekday.isError ? t("settings.saveError") : null}
      onChange={(firstWeekday) => saveFirstWeekday.mutate({ firstWeekday })}
    />
  );
}
