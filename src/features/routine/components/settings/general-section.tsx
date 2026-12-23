import { useTranslation } from "react-i18next";

import { Divider } from "@/shared/components/divider";
import { SectionCard } from "@/shared/components/section-card";

import { LanguageRow } from "./language-row";
import { ThemeRow } from "./theme-row";

export function GeneralSection() {
  const { t } = useTranslation();

  return (
    <SectionCard label={t("settings.general")}>
      <LanguageRow />
      <Divider />
      <ThemeRow />
    </SectionCard>
  );
}
