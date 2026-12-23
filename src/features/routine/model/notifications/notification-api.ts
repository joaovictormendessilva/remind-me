import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  dismissNotificationAsync,
  getAllScheduledNotificationsAsync,
  getExactAlarmPermissionsAsync,
  getNotificationChannelAsync,
  getPermissionsAsync,
  getPresentedNotificationsAsync,
  requestExactAlarmPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setBadgeCountAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type NotificationRequestInput,
} from "expo-notifications";

import { reminderChannelId } from "./notification-constants";

type CreateChannelParams = {
  name: string;
};

type NotificationIdsParams = {
  ids: string[];
};

type SetBadgeParams = {
  count: number;
};

type ScheduleParams = {
  requests: NotificationRequestInput[];
};

const showWhileOpen = () =>
  setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: true }),
  });

const createChannel = ({ name }: CreateChannelParams) =>
  setNotificationChannelAsync(reminderChannelId, { name, importance: AndroidImportance.HIGH });

const readChannel = () => getNotificationChannelAsync(reminderChannelId);

const readPermission = () => getPermissionsAsync();

const askPermission = () => requestPermissionsAsync();

const readExactAlarmPermission = () => getExactAlarmPermissionsAsync();

const askExactAlarmPermission = () => requestExactAlarmPermissionsAsync();

const listScheduled = () => getAllScheduledNotificationsAsync();

const cancel = ({ ids }: NotificationIdsParams) => Promise.all(ids.map((id) => cancelScheduledNotificationAsync(id)));

const listShown = () => getPresentedNotificationsAsync();

const dismiss = ({ ids }: NotificationIdsParams) => Promise.all(ids.map((id) => dismissNotificationAsync(id)));

const schedule = ({ requests }: ScheduleParams) => Promise.all(requests.map((request) => scheduleNotificationAsync(request)));

const setBadge = ({ count }: SetBadgeParams) => setBadgeCountAsync(count);

export const notificationApi = {
  showWhileOpen,
  createChannel,
  readChannel,
  readPermission,
  askPermission,
  readExactAlarmPermission,
  askExactAlarmPermission,
  listScheduled,
  cancel,
  listShown,
  dismiss,
  schedule,
  setBadge,
};
