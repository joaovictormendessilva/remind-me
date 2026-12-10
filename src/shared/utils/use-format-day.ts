import { useTranslation } from "react-i18next";

import { toLocalDate, type CalendarDate } from "./date-time";

export const useFormatDay = () => {
  const { i18n } = useTranslation();
  const dayFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "short", day: "numeric", month: "numeric" });

  return (value: CalendarDate) => dayFormat.format(toLocalDate(value));
};
