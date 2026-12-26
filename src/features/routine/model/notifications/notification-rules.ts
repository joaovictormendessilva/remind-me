import { addDays } from "@/shared/utils/date-time";

import { planDays, safetyDelayMinutes } from "./notification-constants";
import type { PlannedNotification, ReminderStatus, ReminderStatusParams, ScheduledNotification, ShownNotification } from "./notification-types";

import type { Activity } from "../activities/activity-types";
import type { Occurrence } from "../occurrences/occurrence-types";
import { scheduleRules, type DayEntry } from "../schedule/schedule-rules";
import { periods } from "../settings/settings-constants";
import type { AppDay, Settings } from "../settings/settings-types";

export type PlannedNotificationsParams = {
  now: Date;
  activities: Activity[];
  occurrences: Occurrence[];
  settings: Settings;
  frozenUntil: AppDay | null;
  limit: number;
};

export type DueParams = Omit<PlannedNotificationsParams, "limit">;

export type ChangesParams = {
  wanted: ScheduledNotification[];
  scheduled: ScheduledNotification[];
};

export type ChangesResult = {
  cancelIds: string[];
  toSchedule: ScheduledNotification[];
};

export type ShownChangesParams = {
  due: ScheduledNotification[];
  shown: ShownNotification[];
};

export type ShownChangesResult = {
  dismissIds: string[];
  toUpdate: ScheduledNotification[];
};

type DayPlanParams = DueParams & {
  day: AppDay;
};

type NotificationsOfParams = {
  day: AppDay;
  reminders: Reminder[];
  badgeAt: (at: Date) => number;
};

type Reminder = {
  entry: DayEntry;
  notifyAt: Date;
};

const isOpen = ({ status }: DayEntry) => status === "pending" || status === "late";

const dayReminders = ({ day, now, activities, occurrences, settings, frozenUntil }: DayPlanParams): Reminder[] => {
  const { dayEnd, periodStarts, periodAlerts } = settings;

  return scheduleRules
    .daySections({ day, now, activities, occurrences, frozenUntil, dayEnd, periodStarts })
    .flatMap(({ entries }) => entries)
    .filter(isOpen)
    .map((entry) => {
      const { timing, activity } = entry;
      const time = timing.kind === "time" ? timing.time : periodAlerts[timing.period];
      const at = scheduleRules.momentOf({ day, time, dayEnd });
      const minutesBefore = timing.kind === "time" ? activity.reminder.minutesBefore : 0;

      return { entry, notifyAt: new Date(at.getTime() - minutesBefore * 60 * 1000) };
    });
};

const notificationsOf = ({ day, reminders, badgeAt }: NotificationsOfParams): PlannedNotification[] => {
  const periodNotifications = periods.flatMap((period): PlannedNotification[] => {
    const inPeriod = reminders.filter(({ entry: { timing } }) => timing.kind === "period" && timing.period === period);
    const first = inPeriod[0];

    if (!first) return [];

    return [{
      id: `period:${day}:${period}`,
      at: first.notifyAt,
      badge: badgeAt(first.notifyAt),
      content: { kind: "period", period, activityNames: inPeriod.map(({ entry }) => entry.activity.name) },
    }];
  });

  const activityNotifications = reminders.flatMap(({ entry, notifyAt }): PlannedNotification[] => {
    const { activity, occurrence, timing } = entry;

    if (timing.kind === "period") return [];

    return [{
      id: `activity:${activity.id}:${occurrence?.originDay ?? day}:${day}`,
      at: notifyAt,
      badge: badgeAt(notifyAt),
      content: { kind: "activity", activityName: activity.name, time: timing.time, minutesBefore: activity.reminder.minutesBefore },
    }];
  });

  return [...periodNotifications, ...activityNotifications];
};

const countUpTo = (reminders: Reminder[]) => (at: Date) => reminders.filter(({ notifyAt }) => notifyAt <= at).length;

const dayPlan = (params: DayPlanParams): PlannedNotification[] => {
  const { day, now } = params;
  const reminders = dayReminders(params);

  return notificationsOf({ day, reminders: reminders.filter(({ notifyAt }) => notifyAt > now), badgeAt: countUpTo(reminders) });
};

const todayReminders = (params: DueParams) => {
  const day = scheduleRules.toAppDay({ moment: params.now, dayEnd: params.settings.dayEnd });

  return { day, reminders: dayReminders({ ...params, day }) };
};

const due = (params: DueParams): PlannedNotification[] => {
  const { day, reminders } = todayReminders(params);

  return notificationsOf({ day, reminders: reminders.filter(({ notifyAt }) => notifyAt <= params.now), badgeAt: countUpTo(reminders) });
};

const badge = (params: DueParams) => countUpTo(todayReminders(params).reminders)(params.now);

const plannedNotifications = ({ limit, ...params }: PlannedNotificationsParams): PlannedNotification[] => {
  const today = scheduleRules.toAppDay({ moment: params.now, dayEnd: params.settings.dayEnd });
  const notifications = Array.from({ length: planDays }, (_, index) => addDays(today, index))
    .flatMap((day) => dayPlan({ ...params, day }))
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, limit - 1);
  const last = notifications.at(-1);

  if (!last) return [];

  const safety: PlannedNotification = {
    id: "safety",
    at: new Date(last.at.getTime() + safetyDelayMinutes * 60 * 1000),
    badge: last.badge,
    content: { kind: "safety" },
  };

  return [...notifications, safety];
};

const isSame = (a: ScheduledNotification, b: ScheduledNotification) =>
  a.at.getTime() === b.at.getTime() && a.badge === b.badge && a.title === b.title && a.body === b.body && a.exact === b.exact && a.channelId === b.channelId;

const changes = ({ wanted, scheduled }: ChangesParams): ChangesResult => {
  const wantedIds = new Set(wanted.map(({ id }) => id));
  const scheduledById = new Map(scheduled.map((notification) => [notification.id, notification]));

  return {
    cancelIds: scheduled.filter(({ id }) => !wantedIds.has(id)).map(({ id }) => id),
    toSchedule: wanted.filter((notification) => {
      const current = scheduledById.get(notification.id);

      return !current || !isSame(current, notification);
    }),
  };
};

const shownChanges = ({ due, shown }: ShownChangesParams): ShownChangesResult => {
  const dueById = new Map(due.map((notification) => [notification.id, notification]));

  return {
    dismissIds: shown.filter(({ id }) => !dueById.has(id)).map(({ id }) => id),
    toUpdate: shown.flatMap(({ id, title, body }) => {
      const current = dueById.get(id);

      return current && (current.title !== title || current.body !== body) ? [current] : [];
    }),
  };
};

const reminderStatus = ({ permission, canUseExactAlarms }: ReminderStatusParams): ReminderStatus => {
  if (permission !== "allowed") return "off";

  return canUseExactAlarms ? "on" : "late";
};

export const notificationRules = {
  plannedNotifications,
  due,
  badge,
  changes,
  shownChanges,
  reminderStatus,
};
