import { useTranslation } from "react-i18next";

import { IconTile } from "@/shared/components/icon-tile";
import { ListRow } from "@/shared/components/list-row";
import { SectionCard } from "@/shared/components/section-card";

import { useReminderStatus } from "../../model/notifications/use-reminder-status";
import { reminderIcons } from "../reminder-icons";
import { useOpenReminderSettings } from "../use-open-reminder-settings";

export function NotificationsSection() {
  const { t } = useTranslation();
  const status = useReminderStatus();
  const openSettings = useOpenReminderSettings();

  return (
    <SectionCard label={t("settings.notifications")}>
      <ListRow
        leading={<IconTile icon={reminderIcons[status ?? "on"]} />}
        title={t("settings.reminders")}
        description={status && t(`settings.reminderStatus.${status}`)}
        onPress={openSettings}
      />
    </SectionCard>
  );
}
