import type { IconName } from "@/shared/components/icon";

import type { ReminderStatus } from "../model/notifications/notification-types";

export const reminderIcons = {
  on: "bell",
  late: "clock-alert",
  off: "bell-off",
} as const satisfies Record<ReminderStatus, IconName>;
