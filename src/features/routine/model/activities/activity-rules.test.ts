import { parseClockTime, toLocalDate, type CalendarDate, type ClockTime } from "@/shared/utils/date-time";

import { activityRules } from "./activity-rules";
import type { Activity } from "./activity-types";

import type { Occurrence } from "../occurrences/occurrence-types";
import { defaultPeriodStarts } from "../settings/settings-constants";

const clock = (date: CalendarDate, time: ClockTime) => {
  const moment = toLocalDate(date);
  const { hours, minutes } = parseClockTime(time);
  moment.setHours(hours, minutes);

  return moment;
};

const saturday = "2026-12-05";
const base = { now: clock(saturday, "09:00"), dayEnd: "00:00" };

const medicine: Activity = {
  id: "medicine",
  name: "Medicine",
  categoryId: "health",
  timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
  repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-10" },
  reminder: { minutesBefore: 0 },
  createdAt: "2026-12-01T10:00:00.000Z",
  endedOn: null,
};

const notStarted: Activity = { ...medicine, repeat: { kind: "daily", startOn: "2026-12-08", endOn: null } };

const once = (date: CalendarDate, timing: Activity["timing"] = { kind: "time", time: "15:00", toleranceMinutes: 15 }): Activity => ({
  ...medicine,
  id: "once",
  timing,
  repeat: { kind: "once", date },
});

const row = (changes: Partial<Occurrence>): Occurrence => ({
  id: "row",
  activityId: "medicine",
  originDay: saturday,
  day: saturday,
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

const reason = (result: { ok: boolean; reason?: string }) => (result.ok ? "ok" : result.reason);

describe("activityRules.checkDates, end date, on Saturday Dec 5, medicine from Dec 1 to Dec 10", () => {
  const dates = (endOn: CalendarDate | null) =>
    reason(activityRules.checkDates({ ...base, activity: medicine, startOn: "2026-12-01", endOn }));

  it("moving the end to Dec 15 is allowed", () => {
    expect(dates("2026-12-15")).toBe("ok");
  });

  it("moving the end to today, Dec 5, is allowed", () => {
    expect(dates(saturday)).toBe("ok");
  });

  it("moving the end to Friday Dec 4 is blocked: to stop, use 'end'", () => {
    expect(dates("2026-12-04")).toBe("endBeforeToday");
  });

  it("removing the end is allowed", () => {
    expect(dates(null)).toBe("ok");
  });

  it("an end before the start is blocked", () => {
    const result = activityRules.checkDates({ ...base, activity: notStarted, startOn: "2026-12-10", endOn: "2026-12-08" });

    expect(reason(result)).toBe("endBeforeStart");
  });

  it("keeping an end that is already past is allowed, so other fields can still change", () => {
    const finished: Activity = { ...medicine, repeat: { kind: "daily", startOn: "2026-11-20", endOn: "2026-11-30" } };

    expect(reason(activityRules.checkDates({ ...base, activity: finished, startOn: "2026-11-20", endOn: "2026-11-30" }))).toBe("ok");
  });
});

describe("activityRules.checkDates, start date, on Saturday Dec 5", () => {
  it("medicine started on Dec 1: moving the start to Dec 3 is blocked", () => {
    const result = activityRules.checkDates({ ...base, activity: medicine, startOn: "2026-12-03", endOn: "2026-12-10" });

    expect(reason(result)).toBe("alreadyStarted");
  });

  it("an activity starting Dec 8: moving the start to Dec 10 is allowed", () => {
    expect(reason(activityRules.checkDates({ ...base, activity: notStarted, startOn: "2026-12-10", endOn: null }))).toBe("ok");
  });

  it("an activity starting Dec 8: moving the start to Dec 6 is allowed", () => {
    expect(reason(activityRules.checkDates({ ...base, activity: notStarted, startOn: "2026-12-06", endOn: null }))).toBe("ok");
  });

  it("an activity starting Dec 8: moving the start to Dec 4 is blocked, it is in the past", () => {
    expect(reason(activityRules.checkDates({ ...base, activity: notStarted, startOn: "2026-12-04", endOn: null }))).toBe("startInPast");
  });

  it("a one-off activity has no start or end to check", () => {
    expect(reason(activityRules.checkDates({ ...base, activity: once("2026-12-08"), startOn: "2026-12-04", endOn: null }))).toBe("notRecurring");
  });

  it("an activity starting today: moving the start is blocked, it has started", () => {
    const startsToday: Activity = { ...medicine, repeat: { kind: "daily", startOn: saturday, endOn: null } };

    expect(reason(activityRules.checkDates({ ...base, activity: startsToday, startOn: "2026-12-07", endOn: null }))).toBe("alreadyStarted");
  });
});

describe("activityRules.checkOnceDate, on Saturday Dec 5, 'pay the power bill' once on Dec 10", () => {
  const bill = once("2026-12-10", { kind: "time", time: "09:00", toleranceMinutes: 15 });
  const check = (date: CalendarDate, activity = bill, occurrences: Occurrence[] = []) =>
    reason(activityRules.checkOnceDate({ ...base, activity, date, occurrences }));

  it("moving it to Dec 12 is allowed", () => {
    expect(check("2026-12-12")).toBe("ok");
  });

  it("moving it to today, Dec 5, is allowed", () => {
    expect(check(saturday)).toBe("ok");
  });

  it("moving it to Friday Dec 4 is blocked: it is in the past", () => {
    expect(check("2026-12-04")).toBe("dateInPast");
  });

  it("once it is done, the date is blocked: it is a record now", () => {
    expect(check("2026-12-12", bill, [row({ activityId: "once", originDay: "2026-12-10", day: "2026-12-10", status: "done" })])).toBe("resolved");
  });

  it("a bill from Thursday Dec 3 is blocked: its day has passed", () => {
    expect(check("2026-12-12", once("2026-12-03"))).toBe("timePassed");
  });

  it("a recurring activity is blocked: it changes start and end instead", () => {
    expect(check("2026-12-12", medicine)).toBe("recurring");
  });
});

describe("activityRules.checkEnd, on Saturday Dec 5", () => {
  it("ending the medicine today saves Dec 5 as the day it ended", () => {
    expect(activityRules.checkEnd({ ...base, activity: medicine })).toEqual({ ok: true, activity: { ...medicine, endedOn: saturday } });
  });

  it("ending one that is already ended is blocked", () => {
    expect(reason(activityRules.checkEnd({ ...base, activity: { ...medicine, endedOn: "2026-12-03" } }))).toBe("alreadyEnded");
  });

  it("ending a one-off activity is blocked: it is deleted or skipped", () => {
    expect(reason(activityRules.checkEnd({ ...base, activity: once(saturday) }))).toBe("notRecurring");
  });
  it("ending one that starts on Dec 8 is blocked: it is deleted instead", () => {
    expect(reason(activityRules.checkEnd({ ...base, activity: notStarted }))).toBe("notStarted");
  });

  it("ending one planned to end on Dec 5 is blocked: it ends today anyway", () => {
    const endsToday: Activity = { ...medicine, repeat: { kind: "daily", startOn: "2026-12-01", endOn: saturday } };

    expect(reason(activityRules.checkEnd({ ...base, activity: endsToday }))).toBe("plannedEnd");
  });
});

describe("activityRules.actionsFor, on Saturday Dec 5 at 09:00", () => {
  const params = { ...base, occurrences: [] as Occurrence[], periodStarts: defaultPeriodStarts };

  it("offers edit, duplicate, end and delete for the medicine", () => {
    expect(activityRules.actionsFor({ ...params, activity: medicine })).toEqual(["edit", "duplicate", "end", "delete"]);
  });

  it("offers no end for one that starts on Dec 8, and neither edit nor end for one already ended", () => {
    expect(activityRules.actionsFor({ ...params, activity: notStarted })).toEqual(["edit", "duplicate", "delete"]);
    expect(activityRules.actionsFor({ ...params, activity: { ...medicine, endedOn: "2026-12-03" } })).toEqual(["duplicate", "delete"]);
  });

  it("offers edit and delete for a one-off at 15:00, and no edit for a late one at 08:00", () => {
    expect(activityRules.actionsFor({ ...params, activity: once(saturday) })).toEqual(["edit", "duplicate", "delete"]);
    expect(activityRules.actionsFor({ ...params, activity: once(saturday, { kind: "time", time: "08:00", toleranceMinutes: 15 }) })).toEqual(["duplicate", "delete"]);
  });

  it("offers only duplicate for a one-off already done, or one on Dec 4", () => {
    expect(activityRules.actionsFor({ ...params, activity: once(saturday), occurrences: [row({ activityId: "once", status: "done" })] })).toEqual(["duplicate"]);
    expect(activityRules.actionsFor({ ...params, activity: once("2026-12-04") })).toEqual(["duplicate"]);
  });
});

describe("activityRules.canEdit, on Saturday Dec 5 at 09:00", () => {
  const params = { ...base, occurrences: [] as Occurrence[], periodStarts: defaultPeriodStarts };
  const check = (activity: Activity, occurrences: Occurrence[] = []) => reason(activityRules.canEdit({ ...params, activity, occurrences }));

  it("lets the medicine (Dec 1 to Dec 10) and one that starts on Dec 8 change", () => {
    expect(check(medicine)).toBe("ok");
    expect(check(notStarted)).toBe("ok");
  });

  it("lets one that ends today change, but not one that ended on Dec 4", () => {
    expect(check({ ...medicine, repeat: { kind: "daily", startOn: "2026-12-01", endOn: saturday } })).toBe("ok");
    expect(check({ ...medicine, repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-04" } })).toBe("plannedEnd");
  });

  it("does not let one ended with Encerrar change, even on its last day", () => {
    expect(check({ ...medicine, endedOn: saturday })).toBe("alreadyEnded");
  });

  it("lets a one-off at 15:00 change, but not one at 08:00, one done, or one on Dec 4", () => {
    expect(check(once(saturday))).toBe("ok");
    expect(check(once(saturday, { kind: "time", time: "08:00", toleranceMinutes: 15 }))).toBe("timePassed");
    expect(check(once(saturday), [row({ activityId: "once", status: "done" })])).toBe("resolved");
    expect(check(once("2026-12-04"))).toBe("timePassed");
  });

  it("does not let a one-off change at its exact time, but lets one of tomorrow at 08:00 change", () => {
    expect(check(once(saturday, { kind: "time", time: "09:00", toleranceMinutes: 15 }))).toBe("timePassed");
    expect(check(once("2026-12-06", { kind: "time", time: "08:00", toleranceMinutes: 15 }))).toBe("ok");
  });

  it("uses the new time or day of a one-off that was moved", () => {
    const at8 = once(saturday, { kind: "time", time: "08:00", toleranceMinutes: 15 });
    const origin = row({ id: "origin", activityId: "once", time: "15:00", status: "rescheduled" });
    const moved = { id: "moved", activityId: "once", rescheduledFromId: "origin" };

    expect(check(at8, [row({ activityId: "once", time: "20:00", timeEditedAt: "x" })])).toBe("ok");
    expect(check(once(saturday), [origin, row({ ...moved, time: "08:30" })])).toBe("timePassed");
    expect(check(once(saturday), [origin, row({ ...moved, day: "2026-12-06", time: "08:00" })])).toBe("ok");
  });
});

describe("activityRules.checkEdit, on Saturday Dec 5 at 09:00", () => {
  const params = { ...base, occurrences: [] as Occurrence[], periodStarts: defaultPeriodStarts };
  const changesOf = ({ name, categoryId, timing, repeat, reminder }: Activity) => ({ name, categoryId, timing, repeat, reminder });
  const result = (activity: Activity, changes: Partial<ReturnType<typeof changesOf>>) =>
    activityRules.checkEdit({ ...params, activity, changes: { ...changesOf(activity), ...changes } });

  it("moves the medicine to 10:00 and renames it, keeping its id and creation", () => {
    const timing = { kind: "time", time: "10:00", toleranceMinutes: 15 } as const;

    expect(result(medicine, { timing, name: "Vitamin" })).toEqual({ ok: true, activity: { ...medicine, timing, name: "Vitamin" } });
  });

  it("does not turn the medicine into a one-off, nor a one-off into a daily one", () => {
    expect(reason(result(medicine, { repeat: { kind: "once", date: "2026-12-08" } }))).toBe("kindChanged");
    expect(reason(result(once("2026-12-08"), { repeat: { kind: "daily", startOn: "2026-12-08", endOn: null } }))).toBe("kindChanged");
  });

  it("changes the medicine from daily to Mon, Wed and Fri, but not its start of Dec 1", () => {
    expect(reason(result(medicine, { repeat: { kind: "weekdays", weekdays: [1, 3, 5], startOn: "2026-12-01", endOn: "2026-12-10" } }))).toBe("ok");
    expect(reason(result(medicine, { repeat: { kind: "daily", startOn: "2026-12-07", endOn: "2026-12-10" } }))).toBe("alreadyStarted");
  });

  it("moves the end of the medicine to Dec 20, but not to Dec 4", () => {
    expect(reason(result(medicine, { repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-20" } }))).toBe("ok");
    expect(reason(result(medicine, { repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-04" } }))).toBe("endBeforeToday");
  });

  it("moves the start of one that starts on Dec 8 to Dec 6, but not to Dec 4", () => {
    expect(reason(result(notStarted, { repeat: { kind: "daily", startOn: "2026-12-06", endOn: null } }))).toBe("ok");
    expect(reason(result(notStarted, { repeat: { kind: "daily", startOn: "2026-12-04", endOn: null } }))).toBe("startInPast");
  });

  it("moves a one-off at 15:00 to Dec 8, but not to Dec 4", () => {
    expect(reason(result(once(saturday), { repeat: { kind: "once", date: "2026-12-08" } }))).toBe("ok");
    expect(reason(result(once(saturday), { repeat: { kind: "once", date: "2026-12-04" } }))).toBe("dateInPast");
  });

  it("does not change one ended with Encerrar", () => {
    expect(reason(result({ ...medicine, endedOn: saturday }, { name: "Vitamin" }))).toBe("alreadyEnded");
  });
});

describe("activityRules.recordCount", () => {
  const history = [
    row({ id: "dec-2", day: "2026-12-02", status: "done" }),
    row({ id: "dec-3", day: "2026-12-03", status: "notDone" }),
    row({ id: "dec-4", day: "2026-12-04", status: "skipped" }),
  ];

  it("Dec 2 done, Dec 3 not done and Dec 4 skipped are 3 records", () => {
    expect(activityRules.recordCount(medicine, history)).toBe(3);
  });

  it("a pending one postponed today does not count", () => {
    expect(activityRules.recordCount(medicine, [...history, row({ status: "pending", postponeCount: 1 })])).toBe(3);
  });

  it("rows of another activity do not count", () => {
    expect(activityRules.recordCount(medicine, [row({ activityId: "other", status: "done" })])).toBe(0);
  });

  it("an activity created today with nothing marked has 0 records", () => {
    expect(activityRules.recordCount(medicine, [])).toBe(0);
  });

  it("a skip on Dec 4 planned before ending on Dec 3 is not a record", () => {
    expect(activityRules.recordCount({ ...medicine, endedOn: "2026-12-03" }, history)).toBe(2);
  });
});

describe("activityRules.movesAfterEnd, medicine ended on Saturday Dec 5", () => {
  const ended: Activity = { ...medicine, endedOn: saturday };
  const origin = (day: string) => row({ id: day, originDay: day, day, status: "rescheduled" });
  const moved = (from: string, day: string, status: Occurrence["status"] = "pending") =>
    row({ id: `moved-${from}`, originDay: from, day, status, rescheduledFromId: from });

  it("finds today's medicine moved to Monday Dec 7", () => {
    const occurrences = [origin(saturday), moved(saturday, "2026-12-07")];

    expect(activityRules.movesAfterEnd(ended, occurrences)).toEqual([{ origin: occurrences[0], moved: occurrences[1] }]);
  });

  it("leaves out a move from Dec 3 to Dec 4, and one to Dec 7 already done early", () => {
    const occurrences = [origin("2026-12-03"), moved("2026-12-03", "2026-12-04"), origin(saturday), moved(saturday, "2026-12-07", "done")];

    expect(activityRules.movesAfterEnd(ended, occurrences)).toEqual([]);
  });
  it("leaves out a move from Thursday Dec 3 to Dec 7: Dec 3 is already written", () => {
    expect(activityRules.movesAfterEnd(ended, [origin("2026-12-03"), moved("2026-12-03", "2026-12-07")])).toEqual([]);
  });
});

describe("activityRules.canDeleteOnce, on Saturday Dec 5", () => {
  const params = { ...base, occurrences: [] as Occurrence[], periodStarts: defaultPeriodStarts };
  const canDelete = (activity: Activity, changes: Partial<typeof params> = {}) =>
    reason(activityRules.canDeleteOnce({ ...params, activity, ...changes }));

  it("once today at 15:00, at 09:00: can be deleted", () => {
    expect(canDelete(once(saturday))).toBe("ok");
  });

  it("once today at 08:00, at 09:00: can be deleted, it is still pending", () => {
    expect(canDelete(once(saturday, { kind: "time", time: "08:00", toleranceMinutes: 15 }))).toBe("ok");
  });

  it("once today at 08:00, with the day ending at 02:00: can be deleted at 01:59, blocked at 02:00", () => {
    const at8 = once(saturday, { kind: "time", time: "08:00", toleranceMinutes: 15 });

    expect(canDelete(at8, { now: clock("2026-12-06", "01:59"), dayEnd: "02:00" })).toBe("ok");
    expect(canDelete(at8, { now: clock("2026-12-06", "02:00"), dayEnd: "02:00" })).toBe("timePassed");
  });

  it("once tomorrow at 08:00: can be deleted", () => {
    expect(canDelete(once("2026-12-06", { kind: "time", time: "08:00", toleranceMinutes: 15 }))).toBe("ok");
  });

  it("once on Thursday Dec 3: blocked, it is in the past", () => {
    expect(canDelete(once("2026-12-03"))).toBe("timePassed");
  });

  it("once today in the afternoon, at 09:00: can be deleted", () => {
    expect(canDelete(once(saturday, { kind: "period", period: "afternoon" }))).toBe("ok");
  });

  it("once today in the afternoon, at 13:00: can be deleted", () => {
    expect(canDelete(once(saturday, { kind: "period", period: "afternoon" }), { now: clock(saturday, "13:00") })).toBe("ok");
  });

  it("once today at 15:00, already done: blocked, it is a record now", () => {
    const occurrences = [row({ activityId: "once", status: "done" })];

    expect(canDelete(once(saturday), { occurrences })).toBe("resolved");
  });

  it("once today at 08:00, moved to 20:00 with 'edit this', at 09:00: can be deleted", () => {
    const occurrences = [row({ activityId: "once", time: "20:00", timeEditedAt: "x" })];

    expect(canDelete(once(saturday, { kind: "time", time: "08:00", toleranceMinutes: 15 }), { occurrences })).toBe("ok");
  });

  describe("once today at 15:00, moved", () => {
    const origin = row({ id: "origin", activityId: "once", time: "15:00", status: "rescheduled" });
    const moved = (day: CalendarDate, time: ClockTime) =>
      row({ id: "moved", activityId: "once", day, time, rescheduledFromId: "origin" });

    it("to tomorrow at 08:00, at 09:00: can be deleted", () => {
      expect(canDelete(once(saturday), { occurrences: [origin, moved("2026-12-06", "08:00")] })).toBe("ok");
    });

    it("to today at 08:30, at 09:00: can be deleted", () => {
      expect(canDelete(once(saturday), { occurrences: [origin, moved(saturday, "08:30")] })).toBe("ok");
    });

    it("to tomorrow and already done early: blocked, it is a record now", () => {
      const occurrences = [origin, { ...moved("2026-12-06", "08:00"), status: "done" as const }];

      expect(canDelete(once(saturday), { occurrences })).toBe("resolved");
    });
  });

  it("once on Thursday Dec 3, moved to Monday Dec 7: can be deleted", () => {
    const occurrences = [
      row({ id: "origin", activityId: "once", originDay: "2026-12-03", day: "2026-12-03", status: "rescheduled" }),
      row({ id: "moved", activityId: "once", originDay: "2026-12-03", day: "2026-12-07", rescheduledFromId: "origin" }),
    ];

    expect(canDelete(once("2026-12-03"), { occurrences })).toBe("ok");
  });

  it("a recurring activity is blocked: it is ended or deleted with its records", () => {
    expect(canDelete(medicine)).toBe("recurring");
  });
});

describe("activityRules.countInCategory", () => {
  const water: Activity = { ...medicine, id: "water" };
  const study: Activity = { ...medicine, id: "study", categoryId: "studies" };
  const noCategory: Activity = { ...medicine, id: "free", categoryId: null };

  it("medicine and water in Health, study in Studies: Health has 2", () => {
    expect(activityRules.countInCategory({ activities: [medicine, water, study], categoryId: "health" })).toBe(2);
  });

  it("an activity with no category does not count in any category", () => {
    expect(activityRules.countInCategory({ activities: [noCategory], categoryId: "health" })).toBe(0);
  });

  it("with no category asked: counts only the ones without one", () => {
    expect(activityRules.countInCategory({ activities: [medicine, noCategory, study], categoryId: null })).toBe(1);
  });

  it("a category nobody uses has 0", () => {
    expect(activityRules.countInCategory({ activities: [medicine, study], categoryId: "home" })).toBe(0);
  });
});

describe("activityRules.withoutCategory", () => {
  const free = (changes: Partial<Activity>): Activity => ({
    ...medicine,
    categoryId: null,
    repeat: { kind: "daily", startOn: "2026-12-01", endOn: null },
    ...changes,
  });
  const at = (time: ClockTime): Activity["timing"] => ({ kind: "time", time, toleranceMinutes: 0 });
  const namesOf = (activities: Activity[]) =>
    activityRules
      .withoutCategory({ activities, today: saturday, dayEnd: base.dayEnd, periodStarts: defaultPeriodStarts })
      .map(({ name }) => name);

  it("Medicine in Health and Laundry with no category: only Laundry is listed", () => {
    expect(namesOf([medicine, free({ name: "Laundry" })])).toEqual(["Laundry"]);
  });

  it("Cleaning at 14:00, Laundry at 10:00: in the order of the time", () => {
    expect(namesOf([free({ name: "Cleaning", timing: at("14:00") }), free({ name: "Laundry", timing: at("10:00") })])).toEqual([
      "Laundry",
      "Cleaning",
    ]);
  });

  it("two at 10:00: in the order of the name", () => {
    expect(namesOf([free({ name: "Laundry", timing: at("10:00") }), free({ name: "Cleaning", timing: at("10:00") })])).toEqual([
      "Cleaning",
      "Laundry",
    ]);
  });

  it("Swimming at 07:00, ended on Friday Dec 4: listed after the ones still going", () => {
    const swimming = free({ name: "Swimming", timing: at("07:00"), endedOn: "2026-12-04" });

    expect(namesOf([swimming, free({ name: "Laundry", timing: at("10:00") })])).toEqual(["Laundry", "Swimming"]);
  });
});
