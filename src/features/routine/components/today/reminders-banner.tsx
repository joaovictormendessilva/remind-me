import { useTranslation } from "react-i18next";

import { ActionPill } from "@/shared/components/action-pill";

import type { ReminderStatus } from "../../model/notifications/notification-types";
import { reminderIcons } from "../reminder-icons";
import { useOpenReminderSettings } from "../use-open-reminder-settings";

type RemindersBannerProps = {
  status: Exclude<ReminderStatus, "on">;
};

export function RemindersBanner({ status }: RemindersBannerProps) {
  const { t } = useTranslation();
  const openSettings = useOpenReminderSettings();

  return (
    <ActionPill icon={reminderIcons[status]} text={t(`permission.${status}`)} actionLabel={t("permission.turnOn")} onPress={openSettings} />
  );
}
