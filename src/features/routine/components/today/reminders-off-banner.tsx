import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Linking, Pressable } from "react-native";

import { Icon } from "@/shared/components/icon";
import { Text } from "@/shared/components/text";
import { routes } from "@/shared/constants/routes";

import type { NotificationPermission } from "../../model/notifications/notification-types";

type RemindersOffBannerProps = {
  permission: Exclude<NotificationPermission, "allowed">;
};

export function RemindersOffBanner({ permission }: RemindersOffBannerProps) {
  const { t } = useTranslation();
  const turnOn = () => (permission === "canAsk" ? router.push(routes.notificationPermission) : Linking.openSettings());

  return (
    <Pressable
      accessibilityRole="button"
      onPress={turnOn}
      className="flex-row items-center gap-2 self-start rounded-full bg-surface px-4 py-2.5 active:bg-pressed"
    >
      <Icon name="bell-off" size="sm" color="text-muted" />
      <Text variant="small" color="text-muted">
        {t("permission.off")}
      </Text>
      <Text variant="small-strong" color="accent-ink">
        {t("permission.turnOn")}
      </Text>
    </Pressable>
  );
}
