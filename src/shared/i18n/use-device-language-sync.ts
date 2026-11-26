import { useLocales } from "expo-localization";
import { useEffect } from "react";

import { i18n, toAppLanguage } from "./i18n";

export const useDeviceLanguageSync = () => {
  const [locale] = useLocales();
  const language = toAppLanguage(locale.languageCode);

  useEffect(() => {
    if (i18n.language === language) {
      return;
    }

    i18n.changeLanguage(language);
  }, [language]);
};
