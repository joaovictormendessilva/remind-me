import type { TFunction } from "i18next";

import type { ClockTime } from "@/shared/utils/date-time";

import type { Period } from "../settings/settings-types";

export type NotificationContent =
  | { kind: "activity"; activityName: string; time: ClockTime; minutesBefore: number }
  | { kind: "period"; period: Period; activityNames: string[] }
  | { kind: "safety" };

export type PlannedNotification = {
  id: string;
  at: Date;
  badge: number;
  content: NotificationContent;
};

export type ScheduledNotification = {
  id: string;
  at: Date;
  badge: number;
  title: string;
  body: string;
  exact: boolean;
  channelId: string;
};

export type NotificationTextParams = {
  t: TFunction;
  language: string;
  uses24HourClock: boolean;
};

export type NotificationPermission = "allowed" | "canAsk" | "blocked";

export type ReminderStatus = "on" | "late" | "off";

export type ReminderStatusParams = {
  permission: NotificationPermission;
  canUseExactAlarms: boolean;
};

export type ShownNotification = Pick<ScheduledNotification, "id" | "title" | "body">;
