import { notificationRules } from "./notification-rules";
import { useExactAlarmPermission } from "./use-exact-alarm-permission";
import { useNotificationPermission } from "./use-notification-permission";

export const useReminderStatus = () => {
  const { data: permission } = useNotificationPermission();
  const { data: canUseExactAlarms = true } = useExactAlarmPermission();

  return permission && notificationRules.reminderStatus({ permission, canUseExactAlarms });
};
