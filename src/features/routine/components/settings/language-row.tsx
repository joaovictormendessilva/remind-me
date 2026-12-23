import { useTranslation } from "react-i18next";

import { ChoiceRow } from "./choice-row";

import { defaultSettings, languageChoices } from "../../model/settings/settings-constants";
import { useSaveLanguage } from "../../model/settings/use-save-language";
import { useSettings } from "../../model/settings/use-settings";

export function LanguageRow() {
  const { t } = useTranslation();
  const { data: { language } = defaultSettings } = useSettings();
  const saveLanguage = useSaveLanguage();

  return (
    <ChoiceRow
      icon="languages"
      title={t("settings.language")}
      description={t(language === "auto" ? "settings.languageLikePhone" : "settings.languageDescription")}
      options={languageChoices.map((value) => ({ value, label: t(`settings.languages.${value}`) }))}
      value={language}
      error={saveLanguage.isError ? t("settings.saveError") : null}
      onChange={(choice) => saveLanguage.mutate({ language: choice })}
    />
  );
}
