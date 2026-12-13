import { SchedulableTriggerInputTypes, type NotificationPermissionsStatus, type NotificationRequest, type NotificationRequestInput } from "expo-notifications";

import { formatTime } from "@/shared/utils/date-time";

import { reminderChannelId } from "./notification-constants";
import type { NotificationPermission, NotificationTextParams, PlannedNotification, ScheduledNotification } from "./notification-types";

type ToScheduledNotificationParams = NotificationTextParams & {
  exact: boolean;
  notification: PlannedNotification;
};

const textsOf = ({ notification: { content }, t, language, uses24HourClock }: ToScheduledNotificationParams) => {
  if (content.kind === "activity") return { title: content.activityName, body: formatTime({ time: content.time, language, uses24HourClock }) };
  if (content.kind === "period") return { title: t(`periods.${content.period}`), body: content.activityNames.join(", ") };

  return { title: t("notifications.safety"), body: "" };
};

const toScheduledNotification = (params: ToScheduledNotificationParams): ScheduledNotification => {
  const { notification: { id, at, badge }, exact } = params;

  return { id, at, badge, exact, ...textsOf(params) };
};

const requestToScheduledNotification = ({ identifier, content }: NotificationRequest): ScheduledNotification => ({
  id: identifier,
  at: new Date(Number(content.data?.at)),
  badge: content.badge ?? 0,
  title: content.title ?? "",
  body: content.body ?? "",
  exact: content.data?.exact === true,
});

const toNotificationRequest = ({ id, at, badge, title, body, exact }: ScheduledNotification): NotificationRequestInput => ({
  identifier: id,
  content: { title, body: body || null, badge, data: { at: at.getTime(), exact } },
  trigger: { type: SchedulableTriggerInputTypes.DATE, date: at, channelId: reminderChannelId },
});

const toNotificationPermission = ({ granted, canAskAgain }: NotificationPermissionsStatus): NotificationPermission => {
  if (granted) return "allowed";

  return canAskAgain ? "canAsk" : "blocked";
};

export const notificationAdapter = {
  toScheduledNotification,
  requestToScheduledNotification,
  toNotificationRequest,
  toNotificationPermission,
};
