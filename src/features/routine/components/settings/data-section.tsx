import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Card } from "@/shared/components/card";
import { ErrorText } from "@/shared/components/error-text";
import { IconTile } from "@/shared/components/icon-tile";
import { ListRow } from "@/shared/components/list-row";
import { Text } from "@/shared/components/text";

import { useSaveBackup } from "../../model/backup/use-save-backup";

export function DataSection() {
  const { t } = useTranslation();
  const saveBackup = useSaveBackup();

  return (
    <View className="gap-2">
      <Text variant="small-strong" color="text-muted">
        {t("settings.data")}
      </Text>
      <Card>
        <ListRow
          leading={<IconTile icon="upload" />}
          title={t("settings.saveCopy")}
          description={t("settings.saveCopyDescription")}
          hasChevron={false}
          disabled={saveBackup.isPending}
          onPress={() => saveBackup.mutate({ now: new Date() })}
        />
        {saveBackup.isError && <ErrorText message={t("settings.saveCopyError")} />}
      </Card>
    </View>
  );
}
