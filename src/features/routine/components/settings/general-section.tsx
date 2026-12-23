import { useTranslation } from "react-i18next";

import { SectionCard } from "@/shared/components/section-card";

import { LanguageRow } from "./language-row";

export function GeneralSection() {
  const { t } = useTranslation();

  return (
    <SectionCard label={t("settings.general")}>
      <LanguageRow />
    </SectionCard>
  );
}
