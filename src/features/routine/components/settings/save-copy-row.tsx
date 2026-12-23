import { useTranslation } from "react-i18next";

import { ErrorText } from "@/shared/components/error-text";
import { IconTile } from "@/shared/components/icon-tile";
import { ListRow } from "@/shared/components/list-row";

import { useSaveBackup } from "../../model/backup/use-save-backup";

export function SaveCopyRow() {
  const { t } = useTranslation();
  const saveBackup = useSaveBackup();

  return (
    <>
      <ListRow
        leading={<IconTile icon="upload" />}
        title={t("settings.saveCopy")}
        description={t("settings.saveCopyDescription")}
        hasChevron={false}
        disabled={saveBackup.isPending}
        onPress={() => saveBackup.mutate({ now: new Date() })}
      />
      {saveBackup.isError && <ErrorText message={t("settings.saveCopyError")} />}
    </>
  );
}
