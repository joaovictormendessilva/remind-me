import type { TFunction } from "i18next";

import { notificationAdapter } from "./notification-adapter";
import type { PlannedNotification } from "./notification-types";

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
