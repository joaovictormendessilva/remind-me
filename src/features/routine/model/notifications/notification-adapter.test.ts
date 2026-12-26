import { AndroidImportance, SchedulableTriggerInputTypes, type Notification, type NotificationChannel, type NotificationPermissionsStatus, type NotificationRequest } from "expo-notifications";
import type { TFunction } from "i18next";

import { notificationAdapter } from "./notification-adapter";
import { reminderChannelId, reminderSound } from "./notification-constants";
import type { PlannedNotification, ScheduledNotification } from "./notification-types";

const t = ((key: string, options?: Record<string, unknown>) => `${key} ${JSON.stringify(options ?? {})}`) as unknown as TFunction;

const meeting = (minutesBefore: number): PlannedNotification => ({
  id: "activity:meeting:2026-12-15:2026-12-15",
  at: new Date(2026, 11, 15, 10 - (minutesBefore > 0 ? 1 : 0), minutesBefore > 0 ? 60 - minutesBefore : 0),
  badge: 0,
  content: { kind: "activity", activityName: "Meeting", time: "10:00", minutesBefore },
});

const scheduled = (notification: PlannedNotification) =>
  notificationAdapter.toScheduledNotification({ notification, exact: true, t, language: "pt-BR", uses24HourClock: true });

describe("notificationAdapter, the text of a meeting at 10:00", () => {
  it("shows only the time when it reminds on time", () => {
    expect(scheduled(meeting(0))).toMatchObject({ title: "Meeting", body: "10:00" });
  });

  it("says the time and how many minutes are left when it reminds 5 min early", () => {
    expect(scheduled(meeting(5)).body).toBe('notifications.before {"time":"10:00","count":5}');
  });
});

describe("notificationAdapter, the text of the other notifications", () => {
  it("the morning lists its activities", () => {
    const morning: PlannedNotification = { ...meeting(0), content: { kind: "period", period: "morning", activityNames: ["Walk", "Medicine"] } };

    expect(scheduled(morning)).toMatchObject({ title: "periods.morning {}", body: "Walk, Medicine" });
  });

  it("the safety one only has a title", () => {
    expect(scheduled({ ...meeting(0), content: { kind: "safety" } })).toMatchObject({ title: "notifications.safety {}", body: "" });
  });

  it("1 min early still says how many minutes are left", () => {
    expect(scheduled(meeting(1)).body).toBe('notifications.before {"time":"10:00","count":1}');
  });
});

describe("notificationAdapter, what goes to the system and comes back", () => {
  const at = new Date(2026, 11, 15, 10, 0);
  const reminder: ScheduledNotification = { id: "meeting", at, badge: 2, title: "Meeting", body: "10:00", exact: true, channelId: reminderChannelId };
  const requestOf = (content: object) => ({ identifier: "meeting", content }) as unknown as NotificationRequest;

  it("schedules it for its time, and it stays until the person removes it", () => {
    expect(notificationAdapter.toNotificationRequest(reminder)).toEqual({
      identifier: "meeting",
      content: { title: "Meeting", body: "10:00", badge: 2, sound: reminderSound, sticky: true, autoDismiss: false, data: { at: at.getTime(), delivery: "alarmClock", channelId: reminderChannelId } },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: at, channelId: reminderChannelId, delivery: "alarmClock" },
    });
  });

  it("schedules it as best effort when exact alarms are off, and reads it back as not exact", () => {
    const late = { ...reminder, exact: false };
    const { content, trigger } = notificationAdapter.toNotificationRequest(late);

    expect(trigger).toMatchObject({ delivery: "bestEffort" });
    expect(notificationAdapter.requestToScheduledNotification(requestOf(content))).toEqual(late);
  });

  it("reads one scheduled before the alarm clock delivery as not exact, so it is scheduled again", () => {
    const content = { title: "Meeting", body: "10:00", badge: 2, data: { at: at.getTime(), exact: true } };

    expect(notificationAdapter.requestToScheduledNotification(requestOf(content)).exact).toBe(false);
  });

  it("shows it now with no sound and no date", () => {
    const request = notificationAdapter.toShowNowRequest(reminder);

    expect(request.content.sound).toBe(false);
    expect(request.trigger).toEqual({ channelId: reminderChannelId });
  });

  it("sends no body when there is no text", () => {
    expect(notificationAdapter.toNotificationRequest({ ...reminder, body: "" }).content.body).toBeNull();
  });

  it("reads back the same notification that was scheduled", () => {
    const { content } = notificationAdapter.toNotificationRequest(reminder);

    expect(notificationAdapter.requestToScheduledNotification(requestOf(content))).toEqual(reminder);
  });

  it("reads an old one with nothing filled in as empty and not exact", () => {
    const content = { title: null, body: null, badge: null, data: { at: at.getTime() } };

    expect(notificationAdapter.requestToScheduledNotification(requestOf(content))).toEqual({ ...reminder, badge: 0, title: "", body: "", exact: false, channelId: "" });
  });

  it("reads the text of the one on the screen, or empty text", () => {
    const shown = (content: object) => notificationAdapter.toShownNotification({ request: requestOf(content) } as Notification);

    expect(shown({ title: "Meeting", body: "10:00" })).toEqual({ id: "meeting", title: "Meeting", body: "10:00" });
    expect(shown({ title: null, body: null })).toEqual({ id: "meeting", title: "", body: "" });
  });
});

describe("notificationAdapter.toNotificationPermission", () => {
  const permission = (granted: boolean, canAskAgain: boolean, importance?: AndroidImportance) =>
    notificationAdapter.toNotificationPermission({
      permissions: { granted, canAskAgain } as NotificationPermissionsStatus,
      channel: importance === undefined ? null : ({ importance } as NotificationChannel),
    });

  it("is allowed, can still be asked, or is blocked", () => {
    expect(permission(true, true)).toBe("allowed");
    expect(permission(false, true)).toBe("canAsk");
    expect(permission(false, false)).toBe("blocked");
  });

  it("is blocked when only the reminders channel is turned off", () => {
    expect(permission(true, true, AndroidImportance.NONE)).toBe("blocked");
    expect(permission(true, true, AndroidImportance.HIGH)).toBe("allowed");
    expect(permission(false, true, AndroidImportance.NONE)).toBe("canAsk");
  });
});
