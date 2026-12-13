import { SchedulableTriggerInputTypes, type NotificationRequest, type NotificationRequestInput } from "expo-notifications";

import { formatTime } from "@/shared/utils/date-time";

import { reminderChannelId } from "./notification-constants";
import type { NotificationTextParams, PlannedNotification, ScheduledNotification } from "./notification-types";

type ToScheduledNotificationParams = NotificationTextParams & {
  notification: PlannedNotification;
};

const textsOf = ({ notification: { content }, t, language, uses24HourClock }: ToScheduledNotificationParams) => {
  if (content.kind === "activity") return { title: content.activityName, body: formatTime({ time: content.time, language, uses24HourClock }) };
  if (content.kind === "period") return { title: t(`periods.${content.period}`), body: content.activityNames.join(", ") };

  return { title: t("notifications.safety"), body: "" };
};

const toScheduledNotification = (params: ToScheduledNotificationParams): ScheduledNotification => {
  const { id, at, badge } = params.notification;

  return { id, at, badge, ...textsOf(params) };
};

const requestToScheduledNotification = ({ identifier, content }: NotificationRequest): ScheduledNotification => ({
  id: identifier,
  at: new Date(Number(content.data?.at)),
  badge: content.badge ?? 0,
  title: content.title ?? "",
  body: content.body ?? "",
});

const toNotificationRequest = ({ id, at, badge, title, body }: ScheduledNotification): NotificationRequestInput => ({
  identifier: id,
  content: { title, body: body || null, badge, data: { at: at.getTime() } },
  trigger: { type: SchedulableTriggerInputTypes.DATE, date: at, channelId: reminderChannelId },
});

export const notificationAdapter = {
  toScheduledNotification,
  requestToScheduledNotification,
  toNotificationRequest,
};
