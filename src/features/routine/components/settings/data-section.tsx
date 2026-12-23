import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { Divider } from "@/shared/components/divider";
import { Text } from "@/shared/components/text";

import { RestoreCopyRow } from "./restore-copy-row";
import { SaveCopyRow } from "./save-copy-row";

export function DataSection() {
  const { t } = useTranslation();

  return (
    <View className="gap-2">
      <Text variant="small-strong" color="text-muted">
        {t("settings.data")}
      </Text>
      <Card>
        <SaveCopyRow />
        <Divider tight />
        <RestoreCopyRow />
      </Card>
    </View>
  );
}
