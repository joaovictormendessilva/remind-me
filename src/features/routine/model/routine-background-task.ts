import * as BackgroundTask from "expo-background-task";
import * as TaskManager from "expo-task-manager";

import { migrateDatabase } from "@/shared/db/migrate-database";
import { i18n } from "@/shared/i18n/i18n";
import { isDeviceOffsetOutdated, readDeviceCalendar } from "@/shared/utils/device-calendar";

import { notificationService } from "./notifications/notification-service";
import { occurrenceService } from "./occurrences/occurrence-service";
import { settingsService } from "./settings/settings-service";

const taskName = "routine-refresh";
const everyMinutes = 15;

const refresh = async () => {
  const now = new Date();

  if (isDeviceOffsetOutdated({ moment: now })) return;

  await migrateDatabase();
  await settingsService.applyLanguage();
  await occurrenceService.writePastDays({ now });
  await notificationService.sync({ now, t: i18n.t, language: i18n.language, uses24HourClock: readDeviceCalendar().uses24HourClock });
};

TaskManager.defineTask(taskName, async () => {
  try {
    await refresh();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.warn("background refresh", error);
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

const register = () => BackgroundTask.registerTaskAsync(taskName, { minimumInterval: everyMinutes });

export const routineBackgroundTask = { register };
