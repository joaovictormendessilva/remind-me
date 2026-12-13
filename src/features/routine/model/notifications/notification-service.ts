import { addDays } from "@/shared/utils/date-time";

import { notificationAdapter } from "./notification-adapter";
import { notificationApi } from "./notification-api";
import { notificationLimit, planDays } from "./notification-constants";
import { notificationRules } from "./notification-rules";
import type { NotificationTextParams } from "./notification-types";
import { activityService } from "../activities/activity-service";
import { occurrenceService } from "../occurrences/occurrence-service";
import { scheduleRules } from "../schedule/schedule-rules";
import { settingsService } from "../settings/settings-service";

export type SyncParams = NotificationTextParams & {
  now: Date;
};

const syncOnce = async ({ now, ...texts }: SyncParams) => {
  if (!(await notificationApi.isAllowed())) return;

  await notificationApi.createChannel({ name: texts.t("notifications.channel") });

  const settings = await settingsService.get();
  const frozenUntil = await settingsService.getFrozenUntil();
  const today = scheduleRules.toAppDay({ moment: now, dayEnd: settings.dayEnd });
  const activities = await activityService.list();
  const occurrences = await occurrenceService.listBetween({ first: today, last: addDays(today, planDays - 1) });

  const wanted = notificationRules
    .plan({ now, activities, occurrences, settings, frozenUntil, limit: notificationLimit })
    .map((notification) => notificationAdapter.toScheduledNotification({ notification, ...texts }));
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
  sync,
};
