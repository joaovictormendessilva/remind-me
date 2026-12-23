import { useLocales } from "expo-localization";
import { useEffect } from "react";

import { settingsService } from "./settings-service";

type LanguageSyncParams = {
  ready: boolean;
};

export const useLanguageSync = ({ ready }: LanguageSyncParams) => {
  const [{ languageCode }] = useLocales();

  useEffect(() => {
    if (!ready) return;

    settingsService.applyLanguage().catch((error: Error) => console.warn("apply language", error));
  }, [ready, languageCode]);
};
