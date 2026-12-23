import { useTranslation } from "react-i18next";

export const useFormatWeekdayLetter = () => {
  const { i18n } = useTranslation();
  const letterFormat = new Intl.DateTimeFormat(i18n.language, { weekday: "narrow" });

  return (moment: Date) => letterFormat.format(moment).toLocaleUpperCase(i18n.language);
};
