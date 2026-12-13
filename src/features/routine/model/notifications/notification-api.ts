import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type NotificationRequestInput,
} from "expo-notifications";

import { reminderChannelId } from "./notification-constants";

type CreateChannelParams = {
  name: string;
};

type CancelParams = {
  ids: string[];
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

const isAllowed = async () => {
  const { granted } = await getPermissionsAsync();
  return granted;
};

const listScheduled = () => getAllScheduledNotificationsAsync();

const cancel = ({ ids }: CancelParams) => Promise.all(ids.map((id) => cancelScheduledNotificationAsync(id)));

const schedule = ({ requests }: ScheduleParams) => Promise.all(requests.map((request) => scheduleNotificationAsync(request)));

export const notificationApi = {
  showWhileOpen,
  createChannel,
  isAllowed,
  listScheduled,
  cancel,
  schedule,
};
