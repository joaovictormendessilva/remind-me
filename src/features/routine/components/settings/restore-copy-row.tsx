import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmDialog } from "@/shared/components/confirm-dialog";
import { ErrorText } from "@/shared/components/error-text";
import { IconTile } from "@/shared/components/icon-tile";
import { ListRow } from "@/shared/components/list-row";
import { useSnackbar } from "@/shared/components/snackbar";
import { clockTimeOf } from "@/shared/utils/date-time";
import { useFormatTime } from "@/shared/utils/use-format-time";

import { useActivities } from "../../model/activities/use-activities";
import type { Backup } from "../../model/backup/backup-types";
import { usePickBackup } from "../../model/backup/use-pick-backup";
import { useRestoreBackup } from "../../model/backup/use-restore-backup";

export function RestoreCopyRow() {
  const { t, i18n } = useTranslation();
  const formatTime = useFormatTime();
  const snackbar = useSnackbar();
  const { data: activities } = useActivities();
  const pickBackup = usePickBackup();
  const restoreBackup = useRestoreBackup();
  const [toConfirm, setToConfirm] = useState<Backup | null>(null);
  const dateFormat = new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "short", year: "numeric" });
  const copyMoment = toConfirm && new Date(toConfirm.createdAt);

  const errorMessage = () => {
    if (restoreBackup.isError) return t("settings.restoreError");
    if (pickBackup.isError) return t("settings.openCopyError");
    if (pickBackup.data?.kind === "notCopy") return t("settings.notCopy");
    if (pickBackup.data?.kind === "newerVersion") return t("settings.newerVersion");

    return null;
  };

  const restore = (backup: Backup) => {
    setToConfirm(null);
    restoreBackup.mutate({ backup, now: new Date() }, { onSuccess: () => snackbar.show({ message: t("settings.restored"), icon: "history" }) });
  };

  const pick = () => {
    restoreBackup.reset();
    pickBackup.mutate(undefined, {
      onSuccess: (result) => {
        if (result.kind !== "ready") return;

        if (activities?.length === 0) restore(result.backup);
        else setToConfirm(result.backup);
      },
    });
  };

  const error = errorMessage();

  return (
    <>
      <ListRow
        leading={<IconTile icon="history" />}
        title={t("settings.restoreCopy")}
        description={t("settings.restoreCopyDescription")}
        hasChevron={false}
        disabled={pickBackup.isPending || restoreBackup.isPending}
        onPress={pick}
      />
      {error && <ErrorText message={error} />}
      {toConfirm && copyMoment && (
        <ConfirmDialog
          visible
          icon="history"
          title={t("settings.restoreTitle")}
          message={t("settings.restoreMessage", { date: dateFormat.format(copyMoment), time: formatTime(clockTimeOf(copyMoment)) })}
          cancelLabel={t("settings.restoreCancel")}
          confirmLabel={t("settings.restoreConfirm")}
          onCancel={() => setToConfirm(null)}
          onConfirm={() => restore(toConfirm)}
        />
      )}
    </>
  );
}
