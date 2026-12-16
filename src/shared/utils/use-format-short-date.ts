import { useTranslation } from "react-i18next";

import { toLocalDate, type CalendarDate } from "./date-time";

export const useFormatShortDate = () => {
  const { i18n } = useTranslation();
  const dateFormat = new Intl.DateTimeFormat(i18n.language, { day: "2-digit", month: "2-digit" });

  return (value: CalendarDate) => dateFormat.format(toLocalDate(value));
};
