import { addDays } from "@/shared/utils/date-time";

import { planDays, safetyDelayMinutes } from "./notification-constants";
import type { PlannedNotification, ScheduledNotification } from "./notification-types";
import type { Activity } from "../activities/activity-types";
import type { Occurrence } from "../occurrences/occurrence-types";
import { scheduleRules, type DayEntry } from "../schedule/schedule-rules";
import { periods } from "../settings/settings-constants";
import type { AppDay, Settings } from "../settings/settings-types";

export type PlanParams = {
  now: Date;
  activities: Activity[];
  occurrences: Occurrence[];
  settings: Settings;
  frozenUntil: AppDay | null;
  limit: number;
};

export type ChangesParams = {
  wanted: ScheduledNotification[];
  scheduled: ScheduledNotification[];
};

export type ChangesResult = {
  cancelIds: string[];
  toSchedule: ScheduledNotification[];
};

type DayPlanParams = Omit<PlanParams, "limit"> & {
  day: AppDay;
};

type Reminder = {
  entry: DayEntry;
  at: Date;
};

const isOpen = ({ status }: DayEntry) => status === "pending" || status === "late";

const dayReminders = ({ day, now, activities, occurrences, settings, frozenUntil }: DayPlanParams): Reminder[] => {
  const { dayEnd, periodStarts, periodAlerts } = settings;

  return scheduleRules
    .daySections({ day, now, activities, occurrences, frozenUntil, dayEnd, periodStarts })
    .flatMap(({ entries }) => entries)
    .filter(isOpen)
    .map((entry) => {
      const time = entry.timing.kind === "time" ? entry.timing.time : periodAlerts[entry.timing.period];

      return { entry, at: scheduleRules.momentOf({ day, time, dayEnd }) };
    });
};

const dayPlan = (params: DayPlanParams): PlannedNotification[] => {
  const { day, now } = params;
  const reminders = dayReminders(params);
  const badgeAt = (at: Date) => reminders.filter((reminder) => reminder.at <= at).length;
  const upcoming = reminders.filter(({ at }) => at > now);

  const periodNotifications = periods.flatMap((period): PlannedNotification[] => {
    const inPeriod = upcoming.filter(({ entry: { timing } }) => timing.kind === "period" && timing.period === period);
    const first = inPeriod[0];

    if (!first) return [];

    return [{
      id: `period:${day}:${period}`,
      at: first.at,
      badge: badgeAt(first.at),
      content: { kind: "period", period, activityNames: inPeriod.map(({ entry }) => entry.activity.name) },
    }];
  });

  const activityNotifications = upcoming.flatMap(({ entry, at }): PlannedNotification[] => {
    const { activity, occurrence, timing } = entry;

    if (timing.kind === "period") return [];

    return [{
      id: `activity:${activity.id}:${occurrence?.originDay ?? day}:${day}`,
      at,
      badge: badgeAt(at),
      content: { kind: "activity", activityName: activity.name, time: timing.time },
    }];
  });

  return [...periodNotifications, ...activityNotifications];
};

const plan = ({ limit, ...params }: PlanParams): PlannedNotification[] => {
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
  a.at.getTime() === b.at.getTime() && a.badge === b.badge && a.title === b.title && a.body === b.body && a.exact === b.exact;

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

export const notificationRules = {
  plan,
  changes,
};
