import { router } from "expo-router";
import { Linking } from "react-native";

import { routes } from "@/shared/constants/routes";

import { useAskExactAlarmPermission } from "../model/notifications/use-ask-exact-alarm-permission";
import { useNotificationPermission } from "../model/notifications/use-notification-permission";
import { useReminderStatus } from "../model/notifications/use-reminder-status";

export const useOpenReminderSettings = () => {
  const { data: permission } = useNotificationPermission();
  const status = useReminderStatus();
  const askExactAlarm = useAskExactAlarmPermission();

  return () => {
    if (permission === "canAsk") return router.push(routes.notificationPermission);
    if (status === "late") return askExactAlarm.mutate(undefined, { onError: () => Linking.openSettings() });

    Linking.openSettings();
  };
};
