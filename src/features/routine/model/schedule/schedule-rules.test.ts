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
    scheduleRules.categoriesByDay({ ...base, days: week, activities, occurrences })[day];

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

  it("has an entry for every day of the week", () => {
    expect(Object.keys(scheduleRules.categoriesByDay({ ...base, days: week, activities: [walk], occurrences: [] }))).toEqual(week);
  });
});
