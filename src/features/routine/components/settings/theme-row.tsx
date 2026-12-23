import { useTranslation } from "react-i18next";

import { ChoiceRow } from "./choice-row";

import { defaultSettings, themeChoices } from "../../model/settings/settings-constants";
import { useSaveTheme } from "../../model/settings/use-save-theme";
import { useSettings } from "../../model/settings/use-settings";

export function ThemeRow() {
  const { t } = useTranslation();
  const { data: { theme } = defaultSettings } = useSettings();
  const saveTheme = useSaveTheme();

  return (
    <ChoiceRow
      icon="sun-moon"
      title={t("settings.theme")}
      description={t(theme === "auto" ? "settings.themeLikePhone" : "settings.themeDescription")}
      options={themeChoices.map((value) => ({ value, label: t(`settings.themes.${value}`) }))}
      value={theme}
      error={saveTheme.isError ? t("settings.saveError") : null}
      onChange={(choice) => saveTheme.mutate({ theme: choice })}
    />
  );
}
