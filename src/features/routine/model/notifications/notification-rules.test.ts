import { parseClockTime, toLocalDate, type CalendarDate, type ClockTime } from "@/shared/utils/date-time";

import { notificationRules, type PlannedNotificationsParams } from "./notification-rules";
import type { PlannedNotification, ScheduledNotification } from "./notification-types";

import type { Activity } from "../activities/activity-types";
import type { Occurrence } from "../occurrences/occurrence-types";
import { defaultSettings } from "../settings/settings-constants";

const clock = (date: CalendarDate, time: ClockTime) => {
  const moment = toLocalDate(date);
  const { hours, minutes } = parseClockTime(time);
  moment.setHours(hours, minutes, 0, 0);

  return moment;
};

const everyDay = { kind: "daily", startOn: "2026-12-01", endOn: null } as const;

const activity = (id: string, timing: Activity["timing"], repeat: Activity["repeat"] = everyDay): Activity => ({
  id,
  name: id,
  categoryId: null,
  timing,
  repeat,
  reminder: { minutesBefore: 0 },
  createdAt: "2026-12-01T00:00:00.000Z",
  endedOn: null,
});

const atTime = (time: ClockTime): Activity["timing"] => ({ kind: "time", time, toleranceMinutes: 15 });

const row = (changes: Partial<Occurrence>): Occurrence => ({
  id: "row",
  activityId: "medicine",
  originDay: "2026-12-15",
  day: "2026-12-15",
  plannedTime: "08:00",
  plannedPeriod: null,
  plannedToleranceMinutes: 15,
  time: "08:00",
  period: null,
  status: "pending",
  confirmedAt: null,
  confirmedTz: null,
  recordedAt: null,
  postponeCount: 0,
  rescheduledFromId: null,
  timeEditedAt: null,
  doneEarly: false,
  ...changes,
});

const plan = (changes: Partial<PlannedNotificationsParams>) =>
  notificationRules.plannedNotifications({
    now: clock("2026-12-15", "07:30"),
    activities: [],
    occurrences: [],
    settings: defaultSettings,
    frozenUntil: null,
    limit: 64,
    ...changes,
  });

const summary = (notifications: PlannedNotification[]) =>
  notifications.map(({ at: moment, badge, content }) => {
    const when = `${moment.getDate()}/${moment.getMonth() + 1} ${String(moment.getHours()).padStart(2, "0")}:${String(moment.getMinutes()).padStart(2, "0")}`;

    if (content.kind === "activity") return `${when} ${content.activityName} (${badge})`;
    if (content.kind === "period") return `${when} ${content.period}: ${content.activityNames.join(", ")} (${badge})`;

    return `${when} safety (${badge})`;
  });

const medicine = activity("medicine", atTime("08:00"));

describe("notificationRules.plannedNotifications, on Tuesday Dec 15 at 07:30", () => {
  it("plans nothing when there are no activities", () => {
    expect(plan({})).toEqual([]);
  });

  it("plans one reminder per day for a daily 08:00 activity, starting today", () => {
    expect(summary(plan({ activities: [medicine] })).slice(0, 3)).toEqual([
      "15/12 08:00 medicine (1)",
      "16/12 08:00 medicine (1)",
      "17/12 08:00 medicine (1)",
    ]);
  });

  it("gives each reminder an id with the activity and the day", () => {
    expect(plan({ activities: [medicine] })[0]?.id).toBe("activity:medicine:2026-12-15:2026-12-15");
  });

  it("skips today when the 08:00 activity is already done", () => {
    const occurrences = [row({ status: "done", confirmedAt: "2026-12-15T10:10:00.000Z" })];

    expect(summary(plan({ activities: [medicine], occurrences }))[0]).toBe("16/12 08:00 medicine (1)");
  });

  it("skips Dec 17 when it was skipped in advance", () => {
    const occurrences = [row({ originDay: "2026-12-17", day: "2026-12-17", status: "skipped" })];

    expect(summary(plan({ activities: [medicine], occurrences })).slice(0, 3)).toEqual([
      "15/12 08:00 medicine (1)",
      "16/12 08:00 medicine (1)",
      "18/12 08:00 medicine (1)",
    ]);
  });

  it("uses the new time when today's 08:00 was postponed to 08:30", () => {
    const occurrences = [row({ time: "08:30", postponeCount: 1 })];

    expect(summary(plan({ activities: [medicine], occurrences }))[0]).toBe("15/12 08:30 medicine (1)");
  });

  it("plans nothing today at 09:00 for an 08:00 activity, because its time passed", () => {
    expect(summary(plan({ activities: [medicine], now: clock("2026-12-15", "09:00") }))[0]).toBe("16/12 08:00 medicine (1)");
  });

  it("stops after the day the activity was ended", () => {
    const ended = { ...medicine, endedOn: "2026-12-16" };

    expect(summary(plan({ activities: [ended] }))).toEqual([
      "15/12 08:00 medicine (1)",
      "16/12 08:00 medicine (1)",
      "16/12 09:00 safety (1)",
    ]);
  });

  it("plans a one-time activity only on its day", () => {
    const bill = activity("bill", atTime("10:00"), { kind: "once", date: "2026-12-17" });

    expect(summary(plan({ activities: [bill] }))).toEqual(["17/12 10:00 bill (1)", "17/12 11:00 safety (1)"]);
  });
});

describe("notificationRules.plannedNotifications, period reminders on Tuesday Dec 15", () => {
  const desk = activity("desk", { kind: "period", period: "morning" }, { kind: "once", date: "2026-12-15" });
  const papers = activity("papers", { kind: "period", period: "morning" }, { kind: "once", date: "2026-12-15" });
  const deskRow = row({ activityId: "desk", plannedTime: null, time: null, plannedPeriod: "morning", period: "morning" });

  it("sends one 08:00 reminder listing every pending morning activity", () => {
    expect(summary(plan({ activities: [desk, papers] }))[0]).toBe("15/12 08:00 morning: desk, papers (2)");
  });

  it("leaves out a morning activity that is already done", () => {
    const occurrences = [{ ...deskRow, status: "done" as const }];

    expect(summary(plan({ activities: [desk, papers], occurrences }))[0]).toBe("15/12 08:00 morning: papers (1)");
  });

  it("plans no morning reminder when every morning activity is done", () => {
    const occurrences = [{ ...deskRow, status: "done" as const }, { ...deskRow, id: "row-2", activityId: "papers", status: "done" as const }];

    expect(plan({ activities: [desk, papers], occurrences })).toEqual([]);
  });

  it("plans no morning reminder at 08:30, because 08:00 passed", () => {
    expect(plan({ activities: [desk, papers], now: clock("2026-12-15", "08:30") })).toEqual([]);
  });

  it("uses the evening alert time from the settings", () => {
    const cleaning = activity("cleaning", { kind: "period", period: "evening" }, { kind: "once", date: "2026-12-15" });
    const settings = { ...defaultSettings, periodAlerts: { ...defaultSettings.periodAlerts, evening: "20:30" } };

    expect(summary(plan({ activities: [cleaning], settings }))[0]).toBe("15/12 20:30 evening: cleaning (1)");
  });

  it("puts the period reminder before an activity at the same time", () => {
    expect(summary(plan({ activities: [medicine, desk] })).slice(0, 2)).toEqual([
      "15/12 08:00 morning: desk (2)",
      "15/12 08:00 medicine (2)",
    ]);
  });
});

describe("notificationRules.plannedNotifications, badge numbers", () => {
  const vitamin = activity("vitamin", atTime("09:00"));

  it("counts every open reminder of the day up to that moment", () => {
    expect(summary(plan({ activities: [medicine, vitamin] })).slice(0, 2)).toEqual([
      "15/12 08:00 medicine (1)",
      "15/12 09:00 vitamin (2)",
    ]);
  });

  it("counts a late 08:00 activity in the 09:00 reminder when planned at 08:30", () => {
    expect(summary(plan({ activities: [medicine, vitamin], now: clock("2026-12-15", "08:30") }))[0]).toBe("15/12 09:00 vitamin (2)");
  });

  it("does not count an 08:00 activity that is already done", () => {
    const occurrences = [row({ status: "done" })];

    expect(summary(plan({ activities: [medicine, vitamin], occurrences }))[0]).toBe("15/12 09:00 vitamin (1)");
  });

  it("starts again from zero on the next day", () => {
    expect(summary(plan({ activities: [medicine, vitamin] })).slice(2, 4)).toEqual([
      "16/12 08:00 medicine (1)",
      "16/12 09:00 vitamin (2)",
    ]);
  });
});

describe("notificationRules.plannedNotifications, a meeting at 10:00 that reminds 5 min early", () => {
  const meeting = { ...activity("meeting", atTime("10:00")), reminder: { minutesBefore: 5 } };
  const morning = activity("desk", { kind: "period", period: "morning" });

  it("reminds at 09:55, and still says the meeting is at 10:00 in 5 min", () => {
    const [first] = plan({ activities: [meeting] });

    expect(summary([first!])).toEqual(["15/12 09:55 meeting (1)"]);
    expect(first?.content).toEqual({ kind: "activity", activityName: "meeting", time: "10:00", minutesBefore: 5 });
  });

  it("counts the meeting on the app icon from 09:55, together with the open medicine", () => {
    expect(summary(plan({ activities: [medicine, meeting] })).slice(0, 2)).toEqual(["15/12 08:00 medicine (1)", "15/12 09:55 meeting (2)"]);
  });

  it("plans nothing today at 09:56, because the early reminder already came", () => {
    expect(summary(plan({ activities: [meeting], now: clock("2026-12-15", "09:56") }))[0]).toBe("16/12 09:55 meeting (1)");
  });

  it("keeps the period reminder at 08:00, even if the activity asks to remind early", () => {
    const early = { ...morning, reminder: { minutesBefore: 30 } };

    expect(summary(plan({ activities: [early] }))[0]).toBe("15/12 08:00 morning: desk (1)");
  });

});

describe("notificationRules.plannedNotifications, limit and safety notice", () => {
  const vitamin = activity("vitamin", atTime("09:00"));
  const walk = activity("walk", atTime("18:00"));

  it("keeps the last place for the safety notice, 60 minutes after the last reminder", () => {
    const notifications = plan({ activities: [medicine, vitamin, walk], limit: 5 });

    expect(summary(notifications)).toEqual([
      "15/12 08:00 medicine (1)",
      "15/12 09:00 vitamin (2)",
      "15/12 18:00 walk (3)",
      "16/12 08:00 medicine (1)",
      "16/12 09:00 safety (1)",
    ]);
    expect(notifications.at(-1)?.id).toBe("safety");
  });

  it("never plans more than the limit", () => {
    expect(plan({ activities: [medicine, vitamin, walk], limit: 64 })).toHaveLength(64);
  });

  it("looks at most 30 days ahead for a weekly activity", () => {
    const tuesdays = activity("class", atTime("19:00"), { kind: "weekdays", weekdays: [2], startOn: "2026-12-01", endOn: null });

    expect(summary(plan({ activities: [tuesdays] }))).toEqual([
      "15/12 19:00 class (1)",
      "22/12 19:00 class (1)",
      "29/12 19:00 class (1)",
      "5/1 19:00 class (1)",
      "12/1 19:00 class (1)",
      "12/1 20:00 safety (1)",
    ]);
  });
});

describe("notificationRules.plannedNotifications, with the day ending at 03:00", () => {
  it("plans a 01:30 activity on the night after its day", () => {
    const settings = { ...defaultSettings, dayEnd: "03:00" };
    const late = activity("late", atTime("01:30"));

    expect(summary(plan({ activities: [late], settings })).slice(0, 2)).toEqual(["16/12 01:30 late (1)", "17/12 01:30 late (1)"]);
  });
});

describe("notificationRules.changes, comparing the wanted list with what is scheduled", () => {
  const medicineToday: ScheduledNotification = {
    id: "activity:medicine:2026-12-15:2026-12-15",
    at: clock("2026-12-15", "08:00"),
    badge: 1,
    title: "medicine",
    body: "08:00",
    exact: true,
    channelId: "diem-reminders",
  };
  const medicineTomorrow = { ...medicineToday, id: "activity:medicine:2026-12-16:2026-12-16", at: clock("2026-12-16", "08:00") };

  it("changes nothing when both lists are the same", () => {
    expect(notificationRules.changes({ wanted: [medicineToday], scheduled: [{ ...medicineToday, at: clock("2026-12-15", "08:00") }] })).toEqual({
      cancelIds: [],
      toSchedule: [],
    });
  });

  it("schedules what is missing", () => {
    expect(notificationRules.changes({ wanted: [medicineToday, medicineTomorrow], scheduled: [medicineToday] })).toEqual({
      cancelIds: [],
      toSchedule: [medicineTomorrow],
    });
  });

  it("cancels what is no longer wanted, like today's medicine after it was done", () => {
    expect(notificationRules.changes({ wanted: [medicineTomorrow], scheduled: [medicineToday, medicineTomorrow] })).toEqual({
      cancelIds: [medicineToday.id],
      toSchedule: [],
    });
  });

  it("schedules again when the time moved from 08:00 to 08:30", () => {
    const postponed = { ...medicineToday, at: clock("2026-12-15", "08:30"), body: "08:30" };

    expect(notificationRules.changes({ wanted: [postponed], scheduled: [medicineToday] }).toSchedule).toEqual([postponed]);
  });

  it("schedules again when only the badge changed", () => {
    const withBadge = { ...medicineToday, badge: 2 };

    expect(notificationRules.changes({ wanted: [withBadge], scheduled: [medicineToday] }).toSchedule).toEqual([withBadge]);
  });

  it("schedules again when the title changed, like after renaming", () => {
    const renamed = { ...medicineToday, title: "vitamin" };

    expect(notificationRules.changes({ wanted: [renamed], scheduled: [medicineToday] }).toSchedule).toEqual([renamed]);
  });

  it("schedules again when only the body changed, like 08:00 shown as 8:00 AM", () => {
    const twelveHour = { ...medicineToday, body: "8:00 AM" };

    expect(notificationRules.changes({ wanted: [twelveHour], scheduled: [medicineToday] }).toSchedule).toEqual([twelveHour]);
  });

  it("schedules again when exact alarms were turned on after scheduling", () => {
    const inexact = { ...medicineToday, exact: false };

    expect(notificationRules.changes({ wanted: [medicineToday], scheduled: [inexact] }).toSchedule).toEqual([medicineToday]);
  });

  it("schedules again when it still points to the old channel, without the Diem sound", () => {
    const oldChannel = { ...medicineToday, channelId: "reminders" };

    expect(notificationRules.changes({ wanted: [medicineToday], scheduled: [oldChannel] }).toSchedule).toEqual([medicineToday]);
  });

  it("schedules again a notification saved without a valid time", () => {
    const broken = { ...medicineToday, at: new Date(Number.NaN) };

    expect(notificationRules.changes({ wanted: [medicineToday], scheduled: [broken] }).toSchedule).toEqual([medicineToday]);
  });

  it("cancels everything when nothing is wanted", () => {
    expect(notificationRules.changes({ wanted: [], scheduled: [medicineToday, medicineTomorrow] }).cancelIds).toEqual([
      medicineToday.id,
      medicineTomorrow.id,
    ]);
  });
});

describe("notificationRules.due, what should still be on screen on Tuesday Dec 15 at 08:10", () => {
  const due = (changes: Partial<PlannedNotificationsParams>) =>
    notificationRules.due({
      now: clock("2026-12-15", "08:10"),
      activities: [],
      occurrences: [],
      settings: defaultSettings,
      frozenUntil: null,
      ...changes,
    });
  const desk = activity("desk", { kind: "period", period: "morning" }, { kind: "once", date: "2026-12-15" });
  const papers = activity("papers", { kind: "period", period: "morning" }, { kind: "once", date: "2026-12-15" });
  const deskRow = row({ activityId: "desk", plannedTime: null, time: null, plannedPeriod: "morning", period: "morning" });

  it("keeps the 08:00 medicine while it is not done", () => {
    expect(due({ activities: [medicine] }).map(({ id }) => id)).toEqual(["activity:medicine:2026-12-15:2026-12-15"]);
  });

  it("drops the 08:00 medicine once it is done", () => {
    expect(due({ activities: [medicine], occurrences: [row({ status: "done" })] })).toEqual([]);
  });

  it("drops the 08:00 medicine when it was skipped", () => {
    expect(due({ activities: [medicine], occurrences: [row({ status: "skipped" })] })).toEqual([]);
  });

  it("drops the 08:00 medicine when it was postponed to 08:30, because a new reminder comes at 08:30", () => {
    expect(due({ activities: [medicine], occurrences: [row({ time: "08:30", postponeCount: 1 })] })).toEqual([]);
  });

  it("does not include a 09:00 activity before 09:00", () => {
    expect(due({ activities: [activity("walk", atTime("09:00"))] })).toEqual([]);
  });

  it("keeps a 10:00 meeting that reminded 5 min early, from 09:55 on", () => {
    const meeting = { ...activity("meeting", atTime("10:00")), reminder: { minutesBefore: 5 } };

    expect(due({ activities: [meeting], now: clock("2026-12-15", "09:54") })).toEqual([]);
    expect(due({ activities: [meeting], now: clock("2026-12-15", "09:56") }).map(({ id }) => id)).toEqual(["activity:meeting:2026-12-15:2026-12-15"]);
  });

  it("does not include yesterday's medicine on Wednesday morning", () => {
    expect(due({ activities: [medicine], now: clock("2026-12-16", "07:00") })).toEqual([]);
  });

  it("lists only the morning activities that are not done yet", () => {
    const occurrences = [{ ...deskRow, status: "done" as const }];

    expect(summary(due({ activities: [desk, papers], occurrences }))).toEqual(["15/12 08:00 morning: papers (1)"]);
  });

  it("drops the morning reminder when every morning activity is done", () => {
    const occurrences = [{ ...deskRow, status: "done" as const }, { ...deskRow, id: "row-2", activityId: "papers", status: "done" as const }];

    expect(due({ activities: [desk, papers], occurrences })).toEqual([]);
  });
});

describe("notificationRules.shownChanges, comparing what is on screen with what should be", () => {
  const medicineToday: ScheduledNotification = {
    id: "activity:medicine:2026-12-15:2026-12-15",
    at: clock("2026-12-15", "08:00"),
    badge: 1,
    title: "medicine",
    body: "08:00",
    exact: true,
    channelId: "diem-reminders",
  };
  const morning: ScheduledNotification = { ...medicineToday, id: "period:2026-12-15:morning", title: "Morning", body: "desk, papers", badge: 2 };
  const shownOf = ({ id, title, body }: ScheduledNotification) => ({ id, title, body });

  it("changes nothing when what is on screen is still open", () => {
    expect(notificationRules.shownChanges({ due: [medicineToday], shown: [shownOf(medicineToday)] })).toEqual({ dismissIds: [], toUpdate: [] });
  });

  it("removes the medicine from the screen after it was done", () => {
    expect(notificationRules.shownChanges({ due: [], shown: [shownOf(medicineToday)] }).dismissIds).toEqual([medicineToday.id]);
  });

  it("removes the safety notice", () => {
    expect(notificationRules.shownChanges({ due: [], shown: [{ id: "safety", title: "Open the app", body: "" }] }).dismissIds).toEqual(["safety"]);
  });

  it("updates the morning reminder when one of its activities was done", () => {
    const onlyPapers = { ...morning, body: "papers" };

    expect(notificationRules.shownChanges({ due: [onlyPapers], shown: [shownOf(morning)] })).toEqual({ dismissIds: [], toUpdate: [onlyPapers] });
  });

  it("updates a reminder when the activity was renamed", () => {
    const renamed = { ...medicineToday, title: "vitamin" };

    expect(notificationRules.shownChanges({ due: [renamed], shown: [shownOf(medicineToday)] }).toUpdate).toEqual([renamed]);
  });

  it("does not show again a reminder the person already swiped away", () => {
    expect(notificationRules.shownChanges({ due: [medicineToday], shown: [] })).toEqual({ dismissIds: [], toUpdate: [] });
  });
});

describe("notificationRules.badge, the number on the app icon on Tuesday Dec 15", () => {
  const badge = (changes: Partial<PlannedNotificationsParams>) =>
    notificationRules.badge({
      now: clock("2026-12-15", "09:10"),
      activities: [],
      occurrences: [],
      settings: defaultSettings,
      frozenUntil: null,
      ...changes,
    });
  const walk = activity("walk", atTime("09:00"));
  const desk = activity("desk", { kind: "period", period: "morning" }, { kind: "once", date: "2026-12-15" });
  const papers = activity("papers", { kind: "period", period: "morning" }, { kind: "once", date: "2026-12-15" });

  it("is 0 when there are no activities", () => {
    expect(badge({})).toBe(0);
  });

  it("counts the 08:00 medicine and the 09:00 walk at 09:10", () => {
    expect(badge({ activities: [medicine, walk] })).toBe(2);
  });

  it("goes down to 1 after the medicine is done", () => {
    expect(badge({ activities: [medicine, walk], occurrences: [row({ status: "done" })] })).toBe(1);
  });

  it("does not count the 09:00 walk at 08:30", () => {
    expect(badge({ activities: [medicine, walk], now: clock("2026-12-15", "08:30") })).toBe(1);
  });

  it("counts each activity of the morning reminder", () => {
    expect(badge({ activities: [desk, papers] })).toBe(2);
  });

  it("counts a 10:00 meeting from its early reminder at 09:55, and not at 09:54", () => {
    const meeting = { ...activity("meeting", atTime("10:00")), reminder: { minutesBefore: 5 } };

    expect(badge({ activities: [meeting], now: clock("2026-12-15", "09:54") })).toBe(0);
    expect(badge({ activities: [meeting], now: clock("2026-12-15", "09:55") })).toBe(1);
  });

  it("does not count yesterday's open activities on Wednesday morning", () => {
    expect(badge({ activities: [medicine], now: clock("2026-12-16", "07:00") })).toBe(0);
  });
});

describe("notificationRules.reminderStatus", () => {
  it("is on with the notifications and the exact alarms allowed", () => {
    expect(notificationRules.reminderStatus({ permission: "allowed", canUseExactAlarms: true })).toBe("on");
  });

  it("is late without the exact alarms", () => {
    expect(notificationRules.reminderStatus({ permission: "allowed", canUseExactAlarms: false })).toBe("late");
  });

  it("is off without the notifications, even with the exact alarms allowed", () => {
    expect(notificationRules.reminderStatus({ permission: "canAsk", canUseExactAlarms: true })).toBe("off");
    expect(notificationRules.reminderStatus({ permission: "blocked", canUseExactAlarms: true })).toBe("off");
    expect(notificationRules.reminderStatus({ permission: "blocked", canUseExactAlarms: false })).toBe("off");
  });
});
