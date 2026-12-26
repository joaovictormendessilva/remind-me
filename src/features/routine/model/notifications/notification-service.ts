import { addDays } from "@/shared/utils/date-time";

import { notificationAdapter } from "./notification-adapter";
import { notificationApi } from "./notification-api";
import { notificationLimit, planDays } from "./notification-constants";
import { notificationRules } from "./notification-rules";
import type { NotificationTextParams, PlannedNotification } from "./notification-types";

import { activityService } from "../activities/activity-service";
import { occurrenceService } from "../occurrences/occurrence-service";
import { scheduleRules } from "../schedule/schedule-rules";
import { settingsService } from "../settings/settings-service";

export type SyncParams = NotificationTextParams & {
  now: Date;
};

const getPermission = async () =>
  notificationAdapter.toNotificationPermission({
    permissions: await notificationApi.readPermission(),
    channel: await notificationApi.readChannel(),
  });

const canUseExactAlarms = async () => (await notificationApi.readExactAlarmPermission()).granted;

const askPermission = async () => {
  await notificationApi.askPermission();

  const permission = await getPermission();

  if (permission !== "allowed") return permission;

  await notificationApi.askExactAlarmPermission();

  return permission;
};

const syncOnce = async ({ now, ...texts }: SyncParams) => {
  if (!(await notificationApi.readPermission()).granted) return;

  await notificationApi.createChannel({ name: texts.t("notifications.channel") });
  await notificationApi.deleteOldChannel();

  const settings = await settingsService.get();
  const frozenUntil = await settingsService.getFrozenUntil();
  const today = scheduleRules.toAppDay({ moment: now, dayEnd: settings.dayEnd });
  const activities = await activityService.list();
  const occurrences = await occurrenceService.listBetween({ first: today, last: addDays(today, planDays - 1) });
  const exact = await canUseExactAlarms();

  const dayParams = { now, activities, occurrences, settings, frozenUntil };
  const toScheduled = (notification: PlannedNotification) => notificationAdapter.toScheduledNotification({ notification, exact, ...texts });

  const due = notificationRules.due(dayParams).map(toScheduled);
  const shown = (await notificationApi.listShown()).map(notificationAdapter.toShownNotification);
  const { dismissIds, toUpdate } = notificationRules.shownChanges({ due, shown });

  await notificationApi.dismiss({ ids: dismissIds });
  await notificationApi.schedule({ requests: toUpdate.map(notificationAdapter.toShowNowRequest) });
  await notificationApi.setBadge({ count: notificationRules.badge(dayParams) });

  const wanted = notificationRules.plannedNotifications({ ...dayParams, limit: notificationLimit }).map(toScheduled);
  const scheduled = (await notificationApi.listScheduled()).map(notificationAdapter.requestToScheduledNotification);
  const { cancelIds, toSchedule } = notificationRules.changes({ wanted, scheduled });

  await notificationApi.cancel({ ids: cancelIds });
  await notificationApi.schedule({ requests: toSchedule.map(notificationAdapter.toNotificationRequest) });
};

let running: Promise<void> | null = null;
let waiting: SyncParams | null = null;

const sync = (params: SyncParams): Promise<void> => {
  if (running) {
    waiting = params;
    return running;
  }

  running = syncOnce(params).finally(() => {
    running = null;

    if (!waiting) return;

    const next = waiting;
    waiting = null;
    sync(next);
  });

  return running;
};

export const notificationService = {
  showWhileOpen: notificationApi.showWhileOpen,
  getPermission,
  canUseExactAlarms,
  askPermission,
  askExactAlarmPermission: notificationApi.askExactAlarmPermission,
  sync,
};
