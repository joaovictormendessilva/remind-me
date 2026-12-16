import { useTranslation } from "react-i18next";

import { capitalize } from "./text";

export const useFormatShortWeekday = () => {
  const { i18n } = useTranslation();
  const weekdayFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "short" });

  return (moment: Date) => capitalize({ text: weekdayFormat.format(moment).replace(".", "") });
};
