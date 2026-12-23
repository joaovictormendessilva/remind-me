import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Linking } from "react-native";

import { ActionPill } from "@/shared/components/action-pill";
import { routes } from "@/shared/constants/routes";

import type { NotificationPermission } from "../../model/notifications/notification-types";

type RemindersOffBannerProps = {
  permission: Exclude<NotificationPermission, "allowed">;
};

export function RemindersOffBanner({ permission }: RemindersOffBannerProps) {
  const { t } = useTranslation();
  const turnOn = () => (permission === "canAsk" ? router.push(routes.notificationPermission) : Linking.openSettings());

  return <ActionPill icon="bell-off" text={t("permission.off")} actionLabel={t("permission.turnOn")} onPress={turnOn} />;
}
