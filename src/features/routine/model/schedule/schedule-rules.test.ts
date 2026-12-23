import { parseClockTime, toLocalDate, type CalendarDate, type ClockTime } from "@/shared/utils/date-time";

import { scheduleRules } from "./schedule-rules";

import type { Activity, ActivityRepeat } from "../activities/activity-types";
import type { Occurrence } from "../occurrences/occurrence-types";
import { defaultPeriodStarts } from "../settings/settings-constants";
import type { AppDay } from "../settings/settings-types";

const clock = (date: CalendarDate, time: ClockTime) => {
  const moment = toLocalDate(date);
  const { hours, minutes } = parseClockTime(time);
  moment.setHours(hours, minutes);

  return moment;
};

describe("scheduleRules.toAppDay, with the day ending at 03:00", () => {
  const dayEnd = "03:00";

  it("08:00 on Nov 27 belongs to Nov 27", () => {
    expect(scheduleRules.toAppDay({ moment: clock("2026-11-27", "08:00"), dayEnd })).toBe("2026-11-27");
  });

  it("00:30 on Nov 27 still belongs to Nov 26", () => {
    expect(scheduleRules.toAppDay({ moment: clock("2026-11-27", "00:30"), dayEnd })).toBe("2026-11-26");
  });

  it("02:59 on Nov 27 is the last minute of Nov 26", () => {
    expect(scheduleRules.toAppDay({ moment: clock("2026-11-27", "02:59"), dayEnd })).toBe("2026-11-26");
  });

  it("03:00 on Nov 27 is the first minute of Nov 27", () => {
    expect(scheduleRules.toAppDay({ moment: clock("2026-11-27", "03:00"), dayEnd })).toBe("2026-11-27");
  });

  it("01:00 on Dec 1 still belongs to Nov 30", () => {
    expect(scheduleRules.toAppDay({ moment: clock("2026-12-01", "01:00"), dayEnd })).toBe("2026-11-30");
  });
});

describe("scheduleRules.momentOf, Monday Dec 7 with the day ending at 04:00", () => {
  const base = { day: "2026-12-07", dayEnd: "04:00" };

  it("19:10 is 19:10 on Dec 7", () => {
    expect(scheduleRules.momentOf({ ...base, time: "19:10" })).toEqual(clock("2026-12-07", "19:10"));
  });

  it("04:00 is the first minute of Dec 7", () => {
    expect(scheduleRules.momentOf({ ...base, time: "04:00" })).toEqual(clock("2026-12-07", "04:00"));
  });

  it("01:30 is the night after, on Dec 8", () => {
    expect(scheduleRules.momentOf({ ...base, time: "01:30" })).toEqual(clock("2026-12-08", "01:30"));
  });
});

describe("scheduleRules.toAppDay, with the day ending at 00:00", () => {
  it("00:00 on Nov 27 belongs to Nov 27, like a normal calendar", () => {
    expect(scheduleRules.toAppDay({ moment: clock("2026-11-27", "00:00"), dayEnd: "00:00" })).toBe("2026-11-27");
  });
});

describe("scheduleRules.occursOn", () => {
  const wednesday = "2026-12-02";

  it("a one-off activity happens only on its date", () => {
    expect(scheduleRules.occursOn({ repeat: { kind: "once", date: wednesday }, day: wednesday })).toBe(true);
    expect(scheduleRules.occursOn({ repeat: { kind: "once", date: wednesday }, day: "2026-12-03" })).toBe(false);
  });

  it("a daily activity starting on Dec 2 does not happen on Dec 1", () => {
    const repeat = { kind: "daily", startOn: wednesday, endOn: null } as const;

    expect(scheduleRules.occursOn({ repeat, day: "2026-12-01" })).toBe(false);
    expect(scheduleRules.occursOn({ repeat, day: wednesday })).toBe(true);
    expect(scheduleRules.occursOn({ repeat, day: "2027-06-30" })).toBe(true);
  });

  it("a daily activity ending on Dec 5 still happens on Dec 5, but not on Dec 6", () => {
    const repeat = { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-05" } as const;

    expect(scheduleRules.occursOn({ repeat, day: "2026-12-05" })).toBe(true);
    expect(scheduleRules.occursOn({ repeat, day: "2026-12-06" })).toBe(false);
  });

  it("a Monday and Wednesday activity happens on Wednesday Dec 2, not on Thursday Dec 3", () => {
    const repeat: ActivityRepeat = { kind: "weekdays", weekdays: [1, 3], startOn: "2026-11-01", endOn: null };

    expect(scheduleRules.occursOn({ repeat, day: wednesday })).toBe(true);
    expect(scheduleRules.occursOn({ repeat, day: "2026-12-03" })).toBe(false);
  });
});

describe("scheduleRules.happensOn, a daily medicine ended on Saturday Dec 5", () => {
  const medicine: Activity = {
    id: "medicine",
    name: "medicine",
    categoryId: "health",
    timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
    repeat: { kind: "daily", startOn: "2026-12-01", endOn: null },
    reminder: { minutesBefore: 0 },
    createdAt: "2026-12-01T00:00:00.000Z",
    endedOn: "2026-12-05",
  };

  it("still happens on Saturday Dec 5, the day it ended", () => {
    expect(scheduleRules.happensOn({ activity: medicine, day: "2026-12-05" })).toBe(true);
  });

  it("does not happen on Dec 6, the day after it ended", () => {
    expect(scheduleRules.happensOn({ activity: medicine, day: "2026-12-06" })).toBe(false);
  });
});

describe("scheduleRules.lastDayOf", () => {
  const daily = (endOn: CalendarDate | null): ActivityRepeat => ({ kind: "daily", startOn: "2026-12-01", endOn });
  const medicine = (repeat: ActivityRepeat, endedOn: CalendarDate | null): Activity => ({
    id: "medicine",
    name: "medicine",
    categoryId: "health",
    timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
    repeat,
    reminder: { minutesBefore: 0 },
    createdAt: "2026-12-01T00:00:00.000Z",
    endedOn,
  });

  it("has no last day when it has no end", () => {
    expect(scheduleRules.lastDayOf(medicine(daily(null), null))).toBeNull();
  });

  it("is the planned end when it was not ended", () => {
    expect(scheduleRules.lastDayOf(medicine(daily("2026-12-07"), null))).toBe("2026-12-07");
  });

  it("is the day it was ended when it has no planned end", () => {
    expect(scheduleRules.lastDayOf(medicine(daily(null), "2026-12-05"))).toBe("2026-12-05");
  });

  it("is the earlier day when it has both", () => {
    expect(scheduleRules.lastDayOf(medicine(daily("2026-12-07"), "2026-12-05"))).toBe("2026-12-05");
    expect(scheduleRules.lastDayOf(medicine(daily("2026-12-04"), "2026-12-05"))).toBe("2026-12-04");
  });

  it("has no last day for a one-off, which can move to any day", () => {
    expect(scheduleRules.lastDayOf(medicine({ kind: "once", date: "2026-12-05" }, null))).toBeNull();
  });
});

describe("scheduleRules.endedDayOf, on Saturday Dec 5", () => {
  const today = "2026-12-05";
  const swimming = (endOn: AppDay | null, endedOn: AppDay | null): Activity => ({
    id: "swimming",
    name: "Swimming",
    categoryId: null,
    timing: { kind: "period", period: "morning" },
    repeat: { kind: "daily", startOn: "2026-12-01", endOn },
    reminder: { minutesBefore: 0 },
    createdAt: "2026-12-01T10:00:00.000Z",
    endedOn,
  });

  it("no end: still going", () => {
    expect(scheduleRules.endedDayOf({ activity: swimming(null, null), today })).toBeNull();
  });

  it("ended by the person today: ended on Dec 5", () => {
    expect(scheduleRules.endedDayOf({ activity: swimming(null, "2026-12-05"), today })).toBe("2026-12-05");
  });

  it("planned until yesterday: ended on Dec 4", () => {
    expect(scheduleRules.endedDayOf({ activity: swimming("2026-12-04", null), today })).toBe("2026-12-04");
  });

  it("planned until today or later: still going", () => {
    expect(scheduleRules.endedDayOf({ activity: swimming("2026-12-05", null), today })).toBeNull();
    expect(scheduleRules.endedDayOf({ activity: swimming("2026-12-20", null), today })).toBeNull();
  });
});

describe("scheduleRules.periodOf, with the default periods", () => {
  const periodStarts = defaultPeriodStarts;
  const atTime = (time: string) => ({ kind: "time", time, toleranceMinutes: 15 }) as const;

  it("08:00 and 11:59 are in the morning", () => {
    expect(scheduleRules.periodOf({ timing: atTime("08:00"), dayEnd: "00:00", periodStarts })).toBe("morning");
    expect(scheduleRules.periodOf({ timing: atTime("11:59"), dayEnd: "00:00", periodStarts })).toBe("morning");
  });

  it("12:00 is in the afternoon and 18:00 is in the evening", () => {
    expect(scheduleRules.periodOf({ timing: atTime("12:00"), dayEnd: "00:00", periodStarts })).toBe("afternoon");
    expect(scheduleRules.periodOf({ timing: atTime("18:00"), dayEnd: "00:00", periodStarts })).toBe("evening");
  });

  it("05:00 is in the morning when the day ends at 00:00", () => {
    expect(scheduleRules.periodOf({ timing: atTime("05:00"), dayEnd: "00:00", periodStarts })).toBe("morning");
  });

  it("01:00 is in the evening when the day ends at 03:00", () => {
    expect(scheduleRules.periodOf({ timing: atTime("01:00"), dayEnd: "03:00", periodStarts })).toBe("evening");
  });

  it("a period activity keeps its own period", () => {
    const timing = { kind: "period", period: "afternoon" } as const;

    expect(scheduleRules.periodOf({ timing, dayEnd: "00:00", periodStarts })).toBe("afternoon");
  });
});

describe("scheduleRules.startMinute", () => {
  const periodStarts = defaultPeriodStarts;

  it("a morning activity starts at 06:00, before an 08:00 activity", () => {
    const morning = scheduleRules.startMinute({ timing: { kind: "period", period: "morning" }, dayEnd: "00:00", periodStarts });
    const eight = scheduleRules.startMinute({
      timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
      dayEnd: "00:00",
      periodStarts,
    });

    expect(morning).toBeLessThan(eight);
  });

  it("01:00 comes after 23:00 when the day ends at 03:00", () => {
    const late = scheduleRules.startMinute({
      timing: { kind: "time", time: "01:00", toleranceMinutes: 0 },
      dayEnd: "03:00",
      periodStarts,
    });
    const eleven = scheduleRules.startMinute({
      timing: { kind: "time", time: "23:00", toleranceMinutes: 0 },
      dayEnd: "03:00",
      periodStarts,
    });

    expect(late).toBeGreaterThan(eleven);
  });
});

describe("scheduleRules.statusOn, on Wednesday Dec 2", () => {
  const day = "2026-12-02";
  const periodStarts = defaultPeriodStarts;
  const medicine = { kind: "time", time: "08:00", toleranceMinutes: 15 } as const;
  const morning = { kind: "period", period: "morning" } as const;
  const evening = { kind: "period", period: "evening" } as const;

  it("medicine at 08:00 with 15 min of tolerance is pending at 08:15", () => {
    expect(scheduleRules.statusOn({ timing: medicine, day, now: clock(day, "08:15"), dayEnd: "00:00", periodStarts })).toBe("pending");
  });

  it("medicine at 08:00 with 15 min of tolerance is late at 08:16", () => {
    expect(scheduleRules.statusOn({ timing: medicine, day, now: clock(day, "08:16"), dayEnd: "00:00", periodStarts })).toBe("late");
  });

  it("a morning activity is pending at 11:59 and late at 12:00", () => {
    expect(scheduleRules.statusOn({ timing: morning, day, now: clock(day, "11:59"), dayEnd: "00:00", periodStarts })).toBe("pending");
    expect(scheduleRules.statusOn({ timing: morning, day, now: clock(day, "12:00"), dayEnd: "00:00", periodStarts })).toBe("late");
  });

  it("an evening activity is still pending at 23:59", () => {
    expect(scheduleRules.statusOn({ timing: evening, day, now: clock(day, "23:59"), dayEnd: "00:00", periodStarts })).toBe("pending");
  });

  it("on Thursday Dec 3, Wednesday's medicine is not done", () => {
    expect(scheduleRules.statusOn({ timing: medicine, day, now: clock("2026-12-03", "09:00"), dayEnd: "00:00", periodStarts })).toBe("notDone");
  });

  it("on Tuesday Dec 1, Wednesday's medicine is pending", () => {
    expect(scheduleRules.statusOn({ timing: medicine, day, now: clock("2026-12-01", "22:00"), dayEnd: "00:00", periodStarts })).toBe("pending");
  });

  it("with the day ending at 03:00, a 23:00 activity is still late at 01:00 on Dec 3", () => {
    const timing = { kind: "time", time: "23:00", toleranceMinutes: 15 } as const;

    expect(scheduleRules.statusOn({ timing, day, now: clock("2026-12-03", "01:00"), dayEnd: "03:00", periodStarts })).toBe("late");
  });
});

describe("scheduleRules.daySections, on Wednesday Dec 2 at 10:30", () => {
  const day = "2026-12-02";
  const now = clock(day, "10:30");
  const base = { dayEnd: "00:00", periodStarts: defaultPeriodStarts, day, now, occurrences: [], frozenUntil: null };
  const activity = (id: string, timing: Activity["timing"], repeat: Activity["repeat"]): Activity => ({
    id,
    name: id,
    categoryId: "home",
    timing,
    repeat,
    reminder: { minutesBefore: 0 },
    createdAt: "2026-11-01T00:00:00.000Z",
    endedOn: null,
  });
  const everyDay = { kind: "daily", startOn: "2026-11-01", endOn: null } as const;
  const medicine = activity("medicine", { kind: "time", time: "08:00", toleranceMinutes: 15 }, everyDay);
  const desk = activity("desk", { kind: "period", period: "morning" }, { kind: "once", date: day });
  const meeting = activity("meeting", { kind: "time", time: "14:00", toleranceMinutes: 15 }, everyDay);
  const english = activity("english", { kind: "time", time: "19:00", toleranceMinutes: 15 }, everyDay);
  const cleaning = activity("cleaning", { kind: "period", period: "evening" }, everyDay);
  const thursdayOnly = activity("thursday", { kind: "time", time: "09:00", toleranceMinutes: 15 }, { kind: "once", date: "2026-12-03" });
  const ids = (sections: ReturnType<typeof scheduleRules.daySections>) =>
    sections.map(({ period, entries }) => [period, entries.map(({ activity: { id }, status }) => `${id}:${status}`)]);

  it("groups the day by period, in time order, with the period activity first", () => {
    const sections = scheduleRules.daySections({
      ...base,
      activities: [english, meeting, medicine, cleaning, desk, thursdayOnly],
    });

    expect(ids(sections)).toEqual([
      ["morning", ["desk:pending", "medicine:late"]],
      ["afternoon", ["meeting:pending"]],
      ["evening", ["cleaning:pending", "english:pending"]],
    ]);
  });

  it("keeps the medicine ended today, and leaves it out on Dec 3, the day after", () => {
    const ended = { ...medicine, endedOn: day };

    expect(ids(scheduleRules.daySections({ ...base, activities: [ended, meeting] }))).toEqual([
      ["morning", ["medicine:late"]],
      ["afternoon", ["meeting:pending"]],
    ]);
    expect(ids(scheduleRules.daySections({ ...base, day: "2026-12-03", activities: [ended] }))).toEqual([]);
  });

  it("puts the morning activity before a 06:00 activity, since both start at 06:00", () => {
    const sixAm = activity("six", { kind: "time", time: "06:00", toleranceMinutes: 15 }, everyDay);
    const [morning] = scheduleRules.daySections({ ...base, activities: [sixAm, desk] });

    expect(morning.entries.map(({ activity: { id } }) => id)).toEqual(["desk", "six"]);
  });

  it("leaves out a period with no activities", () => {
    const sections = scheduleRules.daySections({ ...base, activities: [medicine, english] });

    expect(sections.map(({ period }) => period)).toEqual(["morning", "evening"]);
  });

  it("returns no sections when nothing happens on the day", () => {
    expect(scheduleRules.daySections({ ...base, activities: [thursdayOnly] })).toEqual([]);
  });
});

describe("scheduleRules.daySections with saved occurrences, on Wednesday Dec 2 at 10:30", () => {
  const day = "2026-12-02";
  const base = { dayEnd: "00:00", periodStarts: defaultPeriodStarts, day, now: clock(day, "10:30"), frozenUntil: "2026-12-01" };
  const medicine: Activity = {
    id: "medicine",
    name: "medicine",
    categoryId: "health",
    timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
    repeat: { kind: "daily", startOn: "2026-11-01", endOn: null },
    reminder: { minutesBefore: 0 },
    createdAt: "2026-11-01T00:00:00.000Z",
    endedOn: null,
  };
  const desk: Activity = { ...medicine, id: "desk", name: "desk", timing: { kind: "period", period: "morning" } };
  const row = (changes: Partial<Occurrence>): Occurrence => ({
    id: "row",
    activityId: "medicine",
    originDay: day,
    day,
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
  const ids = (sections: ReturnType<typeof scheduleRules.daySections>) =>
    sections.map(({ period, entries }) => [period, entries.map(({ activity: { id }, timing, status }) => {
      const at = timing.kind === "time" ? timing.time : timing.period;

      return `${id}@${at}:${status}`;
    })]);

  it("shows the medicine done at 08:05 as done, not as late", () => {
    const occurrences = [row({ status: "done", confirmedAt: "2026-12-02T11:05:00.000Z" })];

    expect(ids(scheduleRules.daySections({ ...base, activities: [medicine], occurrences }))).toEqual([
      ["morning", ["medicine@08:00:done"]],
    ]);
  });

  it("keeps the medicine moved to Dec 4 on Dec 2 as rescheduled, with the day it went to", () => {
    const occurrences = [
      row({ id: "dec-2", status: "rescheduled" }),
      row({ id: "moved", day: "2026-12-04", time: "15:00", rescheduledFromId: "dec-2" }),
    ];
    const sections = scheduleRules.daySections({ ...base, activities: [medicine], occurrences });

    expect(ids(sections)).toEqual([["morning", ["medicine@08:00:rescheduled"]]]);
    expect(sections[0].entries[0].moved?.day).toBe("2026-12-04");
  });

  it("shows the medicine moved from Dec 2 on Dec 4 at 15:00, next to the 08:00 of the rule", () => {
    const occurrences = [row({ id: "moved", day: "2026-12-04", time: "15:00", rescheduledFromId: "dec-2" })];

    expect(ids(scheduleRules.daySections({ ...base, day: "2026-12-04", activities: [medicine], occurrences }))).toEqual([
      ["morning", ["medicine@08:00:pending"]],
      ["afternoon", ["medicine@15:00:pending"]],
    ]);
  });

  it("shows a skipped desk as skipped", () => {
    const occurrences = [row({ activityId: "desk", plannedTime: null, time: null, plannedPeriod: "morning", period: "morning", status: "skipped" })];

    expect(ids(scheduleRules.daySections({ ...base, activities: [desk], occurrences }))).toEqual([
      ["morning", ["desk@morning:skipped"]],
    ]);
  });

  it("moves the medicine postponed to 13:00 to the afternoon, still pending", () => {
    const occurrences = [row({ time: "13:00", postponeCount: 2 })];

    expect(ids(scheduleRules.daySections({ ...base, activities: [medicine, desk], occurrences }))).toEqual([
      ["morning", ["desk@morning:pending"]],
      ["afternoon", ["medicine@13:00:pending"]],
    ]);
  });

  it("keeps the 10:20 medicine pending at 10:30 with its own 15 minutes, after the activity goes to 5", () => {
    const occurrences = [row({ time: "10:20", timeEditedAt: "2026-12-02T10:00:00.000Z" })];
    const shorter: Activity = { ...medicine, timing: { kind: "time", time: "08:00", toleranceMinutes: 5 } };

    expect(ids(scheduleRules.daySections({ ...base, activities: [shorter], occurrences }))).toEqual([
      ["morning", ["medicine@10:20:pending"]],
    ]);
  });

  it("shows the medicine postponed to 10:00 as late at 10:30, after its 15 minutes", () => {
    const occurrences = [row({ time: "10:00", postponeCount: 1 })];

    expect(ids(scheduleRules.daySections({ ...base, activities: [medicine], occurrences }))).toEqual([
      ["morning", ["medicine@10:00:late"]],
    ]);
  });

  it("shows only saved rows on Dec 1, a written day: the medicine row, but not the desk with no row", () => {
    const occurrences = [row({ originDay: "2026-12-01", day: "2026-12-01", status: "notDone" })];

    expect(ids(scheduleRules.daySections({ ...base, day: "2026-12-01", activities: [medicine, desk], occurrences }))).toEqual([
      ["morning", ["medicine@08:00:notDone"]],
    ]);
  });

  it("still calculates Dec 1 when the app was left open and the day is not written yet", () => {
    const params = { ...base, day: "2026-12-01", frozenUntil: "2026-11-30", activities: [medicine], occurrences: [] };

    expect(ids(scheduleRules.daySections(params))).toEqual([["morning", ["medicine@08:00:notDone"]]]);
  });
});

describe("scheduleRules.daySections on Thursday Dec 3, for a medicine ended on Wednesday Dec 2", () => {
  const base = { dayEnd: "00:00", periodStarts: defaultPeriodStarts, day: "2026-12-03", now: clock("2026-12-02", "10:30"), frozenUntil: "2026-12-01" };
  const medicine: Activity = {
    id: "medicine",
    name: "medicine",
    categoryId: "health",
    timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
    repeat: { kind: "daily", startOn: "2026-11-01", endOn: null },
    reminder: { minutesBefore: 0 },
    createdAt: "2026-11-01T00:00:00.000Z",
    endedOn: "2026-12-02",
  };
  const row = (changes: Partial<Occurrence>): Occurrence => ({
    id: "row",
    activityId: "medicine",
    originDay: "2026-12-03",
    day: "2026-12-03",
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
  const shown = (occurrences: Occurrence[]) =>
    scheduleRules.daySections({ ...base, activities: [medicine], occurrences }).flatMap(({ entries }) => entries.map(({ status }) => status));

  it("hides Dec 3 cards that were only plans: time changed, skipped or moved in", () => {
    expect(shown([row({ time: "09:00", timeEditedAt: "x" })])).toEqual([]);
    expect(shown([row({ status: "skipped" })])).toEqual([]);
    expect(shown([row({ originDay: "2026-12-01", rescheduledFromId: "dec-1" })])).toEqual([]);
  });

  it("keeps the Dec 3 medicine done early on Dec 2: it was really done", () => {
    expect(shown([row({ status: "done", doneEarly: true, confirmedAt: "2026-12-02T12:00:00.000Z" })])).toEqual(["done"]);
  });
});

describe("scheduleRules.daysWithEntries, the week from Sunday Nov 29 to Saturday Dec 5, on Wednesday Dec 2", () => {
  const week = ["2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"];
  const base = { dayEnd: "00:00", periodStarts: defaultPeriodStarts, now: clock("2026-12-02", "10:30"), frozenUntil: "2026-12-01" };
  const lesson: Activity = {
    id: "lesson",
    name: "lesson",
    categoryId: "study",
    timing: { kind: "time", time: "19:00", toleranceMinutes: 15 },
    repeat: { kind: "once", date: "2026-12-03" },
    reminder: { minutesBefore: 0 },
    createdAt: "2026-11-01T00:00:00.000Z",
    endedOn: null,
  };
  const row = (changes: Partial<Occurrence>): Occurrence => ({
    id: "row",
    activityId: "lesson",
    originDay: "2026-12-03",
    day: "2026-12-03",
    plannedTime: "19:00",
    plannedPeriod: null,
    plannedToleranceMinutes: 15,
    time: "19:00",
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

  it("marks Thursday Dec 3, the day of the lesson", () => {
    expect(scheduleRules.daysWithEntries({ ...base, days: week, activities: [lesson], occurrences: [] })).toEqual(["2026-12-03"]);
  });

  it("marks Friday Dec 4 and not Dec 3 when the lesson moved to Friday", () => {
    const occurrences = [
      row({ id: "origin", status: "rescheduled" }),
      row({ id: "moved", day: "2026-12-04", rescheduledFromId: "origin" }),
    ];

    expect(scheduleRules.daysWithEntries({ ...base, days: week, activities: [lesson], occurrences })).toEqual(["2026-12-04"]);
  });
});

describe("scheduleRules.categoriesByDay, the week from Sunday Nov 29 to Saturday Dec 5, on Wednesday Dec 2", () => {
  const week = ["2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"];
  const base = { dayEnd: "00:00", periodStarts: defaultPeriodStarts, now: clock("2026-12-02", "10:30"), frozenUntil: "2026-12-01" };
  const activity = (changes: Partial<Activity>): Activity => ({
    id: "walk",
    name: "walk",
    categoryId: "health",
    timing: { kind: "time", time: "07:00", toleranceMinutes: 15 },
    repeat: { kind: "daily", startOn: "2026-11-01", endOn: null },
    reminder: { minutesBefore: 0 },
    createdAt: "2026-11-01T00:00:00.000Z",
    endedOn: null,
    ...changes,
  });
  const walk = activity({});
  const stretch = activity({ id: "stretch", name: "stretch", timing: { kind: "time", time: "21:00", toleranceMinutes: 15 } });
  const lesson = activity({
    id: "lesson",
    name: "lesson",
    categoryId: "study",
    timing: { kind: "time", time: "19:00", toleranceMinutes: 15 },
    repeat: { kind: "once", date: "2026-12-03" },
  });
  const row = (changes: Partial<Occurrence>): Occurrence => ({
    id: "row",
    activityId: "lesson",
    originDay: "2026-12-03",
    day: "2026-12-03",
    plannedTime: "19:00",
    plannedPeriod: null,
    plannedToleranceMinutes: 15,
    time: "19:00",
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
  const categoriesOn = (day: AppDay, activities: Activity[], occurrences: Occurrence[]) =>
    scheduleRules.categoriesByDay({ ...base, pastDayClocks: [], days: week, activities, occurrences })[day];

  it("shows health and study on Thursday Dec 3, in the order of the day", () => {
    expect(categoriesOn("2026-12-03", [lesson, walk], [])).toEqual(["health", "study"]);
  });

  it("shows health once on Friday Dec 4, with two health activities", () => {
    expect(categoriesOn("2026-12-04", [walk, stretch], [])).toEqual(["health"]);
  });

  it("still shows study on Dec 3 when the lesson was skipped", () => {
    expect(categoriesOn("2026-12-03", [lesson], [row({ status: "skipped" })])).toEqual(["study"]);
  });

  it("still shows study on Dec 3 when the lesson is done", () => {
    expect(categoriesOn("2026-12-03", [lesson], [row({ status: "done", confirmedAt: "2026-12-03T22:00:00.000Z" })])).toEqual(["study"]);
  });

  it("moves study from Dec 3 to Dec 4 when the lesson moved to Friday", () => {
    const occurrences = [row({ id: "origin", status: "rescheduled" }), row({ id: "moved", day: "2026-12-04", rescheduledFromId: "origin" })];

    expect(categoriesOn("2026-12-03", [lesson], occurrences)).toEqual([]);
    expect(categoriesOn("2026-12-04", [lesson], occurrences)).toEqual(["study"]);
  });

  it("shows no category for an activity without one", () => {
    expect(categoriesOn("2026-12-03", [activity({ categoryId: null })], [])).toEqual([null]);
  });

  it("shows nothing on Monday Nov 30, a past day with nothing saved", () => {
    expect(categoriesOn("2026-11-30", [walk], [])).toEqual([]);
  });

  it("keeps the order each day had: the walk in the afternoon came before an 11:00 lesson only while the afternoon started at 10:00", () => {
    const afternoonWalk = { ...walk, timing: { kind: "period" as const, period: "afternoon" as const } };
    const morningLesson = { ...lesson, timing: { kind: "time" as const, time: "11:00", toleranceMinutes: 15 }, repeat: walk.repeat };
    const pastDayClocks = [{ until: "2026-12-03", dayEnd: "00:00", periodStarts: { ...defaultPeriodStarts, afternoon: "10:00" } }];
    const byDay = scheduleRules.categoriesByDay({ ...base, frozenUntil: null, days: week, activities: [morningLesson, afternoonWalk], occurrences: [], pastDayClocks });

    expect(byDay["2026-12-03"]).toEqual(["health", "study"]);
    expect(byDay["2026-12-04"]).toEqual(["study", "health"]);
  });

  it("has an entry for every day of the week", () => {
    expect(Object.keys(scheduleRules.categoriesByDay({ ...base, pastDayClocks: [], days: week, activities: [walk], occurrences: [] }))).toEqual(week);
  });
});

describe("scheduleRules.activityWeeks, the 07:00 walk since Dec 1, on Monday Dec 14 at 10:00", () => {
  const today = "2026-12-14";
  const walk: Activity = {
    id: "walk",
    name: "Walk",
    categoryId: "health",
    timing: { kind: "time", time: "07:00", toleranceMinutes: 15 },
    repeat: { kind: "daily", startOn: "2026-12-01", endOn: null },
    reminder: { minutesBefore: 0 },
    createdAt: "2026-12-01T10:00:00.000Z",
    endedOn: null,
  };
  const row = (day: AppDay, changes: Partial<Occurrence> = {}): Occurrence => ({
    id: `walk-${day}`,
    activityId: "walk",
    originDay: day,
    day,
    plannedTime: "07:00",
    plannedPeriod: null,
    plannedToleranceMinutes: 15,
    time: "07:00",
    period: null,
    status: "notDone",
    confirmedAt: null,
    confirmedTz: null,
    recordedAt: null,
    postponeCount: 0,
    rescheduledFromId: null,
    timeEditedAt: null,
    doneEarly: false,
    ...changes,
  });
  const daysFrom = (first: number, last: number) =>
    Array.from({ length: last - first + 1 }, (_, index) => `2026-12-${String(first + index).padStart(2, "0")}`);
  const written = daysFrom(1, 13).map((day) => row(day));
  const base = {
    activity: walk,
    occurrences: written,
    now: clock(today, "10:00"),
    dayEnd: "00:00",
    periodStarts: defaultPeriodStarts,
    frozenUntil: "2026-12-13",
    firstWeekday: 0 as const,
    weekCount: 2,
  };
  const daysOf = (weeks: { entries: { day: AppDay }[] }[]) => weeks.map(({ entries }) => entries.map(({ day }) => day));

  it("shows this week from Sunday Dec 13 and last week from Sunday Dec 6, newest day first", () => {
    const { weeks } = scheduleRules.activityWeeks(base);

    expect(weeks.map(({ first, last }) => [first, last])).toEqual([
      ["2026-12-13", "2026-12-19"],
      ["2026-12-06", "2026-12-12"],
    ]);
    expect(daysOf(weeks)).toEqual([[today, "2026-12-13"], daysFrom(6, 12).reverse()]);
  });

  it("shows today's walk, with no saved row, as late at 10:00", () => {
    const [thisWeek] = scheduleRules.activityWeeks(base).weeks;

    expect(thisWeek.entries[0]).toMatchObject({ day: today, occurrence: null, status: "late" });
  });

  it("keeps the saved status of a past day", () => {
    const done = row("2026-12-13", { status: "done", confirmedAt: clock("2026-12-13", "07:05").toISOString() });
    const [thisWeek] = scheduleRules.activityWeeks({ ...base, occurrences: [done] }).weeks;

    expect(thisWeek.entries[1]).toMatchObject({ day: "2026-12-13", status: "done", occurrence: done });
  });

  it("has more to show with 2 weeks, and nothing more with 3, because the walk started on Tuesday Dec 1", () => {
    expect(scheduleRules.activityWeeks(base).hasMore).toBe(true);

    const { weeks, hasMore } = scheduleRules.activityWeeks({ ...base, weekCount: 3 });

    expect(hasMore).toBe(false);
    expect(daysOf(weeks)[2]).toEqual(daysFrom(1, 5).reverse());
  });

  it("has nothing more when the walk started on Sunday Dec 6, the first day of last week", () => {
    const fromDec6: Activity = { ...walk, repeat: { kind: "daily", startOn: "2026-12-06", endOn: null } };

    expect(scheduleRules.activityWeeks({ ...base, activity: fromDec6, occurrences: written.slice(5) }).hasMore).toBe(false);
  });

  it("starts the week on Monday Dec 14 when the phone starts weeks on Monday", () => {
    const { weeks } = scheduleRules.activityWeeks({ ...base, firstWeekday: 1 });

    expect(weeks.map(({ first }) => first)).toEqual([today, "2026-12-07"]);
  });

  it("leaves out a week with nothing written, like days before the app was installed", () => {
    const { weeks, hasMore } = scheduleRules.activityWeeks({ ...base, occurrences: [] });

    expect(daysOf(weeks)).toEqual([[today]]);
    expect(hasMore).toBe(false);
  });

  it("has nothing more before Dec 6 when rows start on Saturday Dec 12, for a walk set to start on Nov 12", () => {
    const backdated: Activity = { ...walk, repeat: { kind: "daily", startOn: "2026-11-12", endOn: null } };
    const { weeks, hasMore } = scheduleRules.activityWeeks({ ...base, activity: backdated, occurrences: written.slice(11) });

    expect(daysOf(weeks)).toEqual([[today, "2026-12-13"], ["2026-12-12"]]);
    expect(hasMore).toBe(false);
  });

  it("shows Dec 10 as moved, with the new day Dec 16, for a walk moved ahead", () => {
    const origin = row("2026-12-10", { status: "rescheduled" });
    const moved = row("2026-12-16", { id: "moved", originDay: "2026-12-10", status: "pending", rescheduledFromId: origin.id });
    const occurrences = written.map((occurrence) => (occurrence.day === "2026-12-10" ? origin : occurrence)).concat(moved);
    const [, lastWeek] = scheduleRules.activityWeeks({ ...base, occurrences }).weeks;
    const dec10 = lastWeek.entries.find(({ day }) => day === "2026-12-10");

    expect(dec10).toMatchObject({ status: "rescheduled", moved: { day: "2026-12-16" } });
  });

  it("has nothing more for a walk set to start on Sunday Dec 13, the last written day, with no row on that day", () => {
    const lateStart: Activity = { ...walk, repeat: { kind: "daily", startOn: "2026-12-13", endOn: null } };
    const { hasMore } = scheduleRules.activityWeeks({ ...base, activity: lateStart, occurrences: [], firstWeekday: 1, weekCount: 1 });

    expect(hasMore).toBe(false);
  });

  it("starts at the week of Thursday Dec 3 for a walk ended on Dec 3", () => {
    const { weeks, hasMore } = scheduleRules.activityWeeks({ ...base, activity: { ...walk, endedOn: "2026-12-03" } });

    expect(weeks.map(({ first }) => first)).toEqual(["2026-11-29"]);
    expect(daysOf(weeks)).toEqual([daysFrom(1, 3).reverse()]);
    expect(hasMore).toBe(false);
  });

  it("starts at the week of Saturday Dec 5 for a walk set to end on Dec 5", () => {
    const { weeks } = scheduleRules.activityWeeks({ ...base, activity: { ...walk, repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-05" } } });

    expect(daysOf(weeks)).toEqual([daysFrom(1, 5).reverse()]);
  });

  it("starts at today for a walk set to end on Thursday Dec 31", () => {
    const { weeks } = scheduleRules.activityWeeks({ ...base, activity: { ...walk, repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-31" } } });

    expect(daysOf(weeks)).toEqual([[today, "2026-12-13"], daysFrom(6, 12).reverse()]);
  });

  it("shows only Wednesday Dec 2 for a walk done once on Dec 2", () => {
    const once: Activity = { ...walk, repeat: { kind: "once", date: "2026-12-02" } };
    const { weeks } = scheduleRules.activityWeeks({ ...base, activity: once, occurrences: [row("2026-12-02")] });

    expect(daysOf(weeks)).toEqual([["2026-12-02"]]);
  });

  it("shows Dec 2 and the new day Wednesday Dec 9 for a walk once on Dec 2 moved to Dec 9", () => {
    const once: Activity = { ...walk, repeat: { kind: "once", date: "2026-12-02" } };
    const origin = row("2026-12-02", { status: "rescheduled" });
    const moved = row("2026-12-09", { id: "moved", originDay: "2026-12-02", rescheduledFromId: origin.id });
    const { weeks } = scheduleRules.activityWeeks({ ...base, activity: once, occurrences: [origin, moved] });

    expect(daysOf(weeks)).toEqual([["2026-12-09"], ["2026-12-02"]]);
  });

  it("shows Monday Nov 30 for a walk from Dec 1 moved back to Nov 30", () => {
    const origin = row("2026-12-01", { status: "rescheduled" });
    const moved = row("2026-11-30", { id: "moved", originDay: "2026-12-01", rescheduledFromId: origin.id });
    const occurrences = written.map((occurrence) => (occurrence.day === "2026-12-01" ? origin : occurrence)).concat(moved);
    const { weeks } = scheduleRules.activityWeeks({ ...base, occurrences, weekCount: 3 });

    expect(daysOf(weeks)[2]).toEqual(["2026-12-05", "2026-12-04", "2026-12-03", "2026-12-02", "2026-12-01", "2026-11-30"]);
  });

  it("shows nothing yet for a walk that starts on Friday Dec 18", () => {
    const later: Activity = { ...walk, repeat: { kind: "daily", startOn: "2026-12-18", endOn: null } };

    expect(scheduleRules.activityWeeks({ ...base, activity: later, occurrences: [] })).toEqual({ weeks: [], hasMore: false });
  });

  it("shows the last 7 days, Tuesday Dec 8 to today, newest first", () => {
    const entries = scheduleRules.recentEntries({ ...base, dayCount: 7 });

    expect(entries.map(({ day }) => day)).toEqual(daysFrom(8, 14).reverse());
  });

  it("counts all 14 days since Dec 1 in the total", () => {
    expect(scheduleRules.entryCount(base)).toBe(14);
  });

  it("shows only Dec 1 to Dec 3 for a walk ended on Dec 3", () => {
    const ended = { ...base, activity: { ...walk, endedOn: "2026-12-03" } };

    expect(scheduleRules.recentEntries({ ...ended, dayCount: 7 }).map(({ day }) => day)).toEqual(daysFrom(1, 3).reverse());
    expect(scheduleRules.entryCount(ended)).toBe(3);
  });

  it("shows two rows on Friday Dec 11 when Thursday Dec 10 was moved to it", () => {
    const origin = row("2026-12-10", { status: "rescheduled" });
    const moved = row("2026-12-11", { id: "moved", originDay: "2026-12-10", rescheduledFromId: origin.id, time: "18:00" });
    const occurrences = written.map((occurrence) => (occurrence.day === "2026-12-10" ? origin : occurrence)).concat(moved);
    const entries = scheduleRules.recentEntries({ ...base, occurrences, dayCount: 7 });

    expect(entries.filter(({ day }) => day === "2026-12-11")).toHaveLength(2);
    expect(scheduleRules.entryCount({ ...base, occurrences })).toBe(15);
  });

  it("shows nothing for a walk that starts on Friday Dec 18", () => {
    const later: Activity = { ...walk, repeat: { kind: "daily", startOn: "2026-12-18", endOn: null } };

    expect(scheduleRules.recentEntries({ ...base, activity: later, occurrences: [], dayCount: 7 })).toEqual([]);
    expect(scheduleRules.entryCount({ ...base, activity: later, occurrences: [] })).toBe(0);
  });

  it("leaves out the rows of another activity on the same days", () => {
    const tea = daysFrom(6, 13).map((day) => row(day, { id: `tea-${day}`, activityId: "tea" }));
    const { weeks } = scheduleRules.activityWeeks({ ...base, occurrences: [...written, ...tea] });

    expect(weeks.flatMap(({ entries }) => entries).every(({ activity }) => activity.id === "walk")).toBe(true);
    expect(daysOf(weeks)[1]).toHaveLength(7);
  });
});
