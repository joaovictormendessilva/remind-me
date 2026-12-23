import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Divider } from "@/shared/components/divider";
import { SectionCard } from "@/shared/components/section-card";

import { RestoreCopyRow } from "./restore-copy-row";
import { SaveCopyRow } from "./save-copy-row";

export function DataSection() {
  const { t } = useTranslation();

  return (
    <SectionCard label={t("settings.data")}>
      <View>
        <SaveCopyRow />
        <Divider />
        <RestoreCopyRow />
      </View>
    </SectionCard>
  );
}
