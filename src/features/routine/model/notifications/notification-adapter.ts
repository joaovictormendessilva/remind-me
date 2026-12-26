import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  type Notification,
  type NotificationChannel,
  type NotificationContentInput,
  type NotificationPermissionsStatus,
  type NotificationRequest,
  type NotificationRequestInput,
} from "expo-notifications";

import { formatTime } from "@/shared/utils/date-time";

import { reminderChannelId, reminderSound } from "./notification-constants";
import type { NotificationPermission, NotificationTextParams, PlannedNotification, ScheduledNotification, ShownNotification } from "./notification-types";

const exactDelivery = "alarmClock";

type ToScheduledNotificationParams = NotificationTextParams & {
  exact: boolean;
  notification: PlannedNotification;
};

type ToNotificationPermissionParams = {
  permissions: NotificationPermissionsStatus;
  channel: NotificationChannel | null;
};

const textsOf = ({ notification: { content }, t, language, uses24HourClock }: ToScheduledNotificationParams) => {
  if (content.kind === "activity") {
    const time = formatTime({ time: content.time, language, uses24HourClock });

    return { title: content.activityName, body: content.minutesBefore > 0 ? t("notifications.before", { time, count: content.minutesBefore }) : time };
  }
  if (content.kind === "period") return { title: t(`periods.${content.period}`), body: content.activityNames.join(", ") };

  return { title: t("notifications.safety"), body: "" };
};

const toScheduledNotification = (params: ToScheduledNotificationParams): ScheduledNotification => {
  const { notification: { id, at, badge }, exact } = params;

  return { id, at, badge, exact, channelId: reminderChannelId, ...textsOf(params) };
};

const requestToScheduledNotification = ({ identifier, content }: NotificationRequest): ScheduledNotification => ({
  id: identifier,
  at: new Date(Number(content.data?.at)),
  badge: content.badge ?? 0,
  title: content.title ?? "",
  body: content.body ?? "",
  exact: content.data?.delivery === exactDelivery,
  channelId: String(content.data?.channelId ?? ""),
});

const toShownNotification = ({ request: { identifier, content } }: Notification): ShownNotification => ({
  id: identifier,
  title: content.title ?? "",
  body: content.body ?? "",
});

const deliveryOf = ({ exact }: ScheduledNotification) => (exact ? exactDelivery : "bestEffort");

const contentOf = (notification: ScheduledNotification): NotificationContentInput => ({
  title: notification.title,
  body: notification.body || null,
  badge: notification.badge,
  sound: reminderSound,
  sticky: true,
  autoDismiss: false,
  data: { at: notification.at.getTime(), delivery: deliveryOf(notification), channelId: notification.channelId },
});

const toNotificationRequest = (notification: ScheduledNotification): NotificationRequestInput => ({
  identifier: notification.id,
  content: contentOf(notification),
  trigger: {
    type: SchedulableTriggerInputTypes.DATE,
    date: notification.at,
    channelId: notification.channelId,
    delivery: deliveryOf(notification),
  },
});

const toShowNowRequest = (notification: ScheduledNotification): NotificationRequestInput => ({
  identifier: notification.id,
  content: { ...contentOf(notification), sound: false },
  trigger: { channelId: notification.channelId },
});

const toNotificationPermission = ({ permissions: { granted, canAskAgain }, channel }: ToNotificationPermissionParams): NotificationPermission => {
  if (!granted) return canAskAgain ? "canAsk" : "blocked";

  return channel?.importance === AndroidImportance.NONE ? "blocked" : "allowed";
};

export const notificationAdapter = {
  toScheduledNotification,
  requestToScheduledNotification,
  toShownNotification,
  toNotificationRequest,
  toShowNowRequest,
  toNotificationPermission,
};
