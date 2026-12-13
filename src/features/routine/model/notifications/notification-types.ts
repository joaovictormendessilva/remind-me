import type { ClockTime } from "@/shared/utils/date-time";

import type { Period } from "../settings/settings-types";

export type NotificationContent =
  | { kind: "activity"; activityName: string; time: ClockTime }
  | { kind: "period"; period: Period; activityNames: string[] }
  | { kind: "safety" };

export type PlannedNotification = {
  id: string;
  at: Date;
  badge: number;
  content: NotificationContent;
};
