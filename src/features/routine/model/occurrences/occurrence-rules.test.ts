import { parseClockTime, toLocalDate, type CalendarDate, type ClockTime } from "@/shared/utils/date-time";

import { occurrenceRules } from "./occurrence-rules";
import type { Occurrence } from "./occurrence-types";

import type { Activity } from "../activities/activity-types";
import type { DayEntry } from "../schedule/schedule-rules";
import { defaultPeriodStarts } from "../settings/settings-constants";
import type { Period } from "../settings/settings-types";

const clock = (date: CalendarDate, time: ClockTime) => {
  const moment = toLocalDate(date);
  const { hours, minutes } = parseClockTime(time);
  moment.setHours(hours, minutes);

  return moment;
};

const activity = (changes: Partial<Activity> = {}): Activity => ({
  id: "medicine",
  name: "Medicine",
  categoryId: "health",
  timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
  repeat: { kind: "daily", startOn: "2026-12-01", endOn: null },
  reminder: { minutesBefore: 0 },
  createdAt: "2026-12-01T10:00:00.000Z",
  endedOn: null,
  ...changes,
});

const nothingDone = {
  confirmedAt: null,
  confirmedTz: null,
  recordedAt: null,
  postponeCount: 0,
  rescheduledFromId: null,
  timeEditedAt: null,
  doneEarly: false,
};

const row = (changes: Partial<Occurrence>): Occurrence => ({
  id: "row",
  activityId: "medicine",
  originDay: "2026-12-01",
  day: "2026-12-01",
  plannedTime: "08:00",
  plannedPeriod: null,
  plannedToleranceMinutes: 15,
  time: "08:00",
  period: null,
  status: "done",
  ...nothingDone,
  ...changes,
});

const saturdayMorning = clock("2026-12-05", "09:00");

const mondayEvening = { day: "2026-12-07", now: clock("2026-12-07", "20:30"), dayEnd: "04:00" };

describe("occurrenceRules.pastDaysToWrite, on Saturday Dec 5", () => {
  const base = { occurrences: [], now: saturdayMorning, dayEnd: "00:00" };
  const days = (result: ReturnType<typeof occurrenceRules.pastDaysToWrite>) => result.newOccurrences.map(({ day }) => day);

  it("on the first open, writes nothing and marks up to Dec 4", () => {
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity()], frozenUntil: null });

    expect(result).toEqual({ newOccurrences: [], notDoneIds: [], frozenUntil: "2026-12-04" });
  });

  it("written up to Dec 1, writes Dec 2, 3 and 4 as not done at 08:00", () => {
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity()], frozenUntil: "2026-12-01" });

    expect(result.frozenUntil).toBe("2026-12-04");
    expect(result.newOccurrences).toEqual(
      ["2026-12-02", "2026-12-03", "2026-12-04"].map((day) => ({
        activityId: "medicine",
        originDay: day,
        day,
        plannedTime: "08:00",
        plannedPeriod: null,
        plannedToleranceMinutes: 15,
        time: "08:00",
        period: null,
        status: "notDone",
        ...nothingDone,
      })),
    );
  });

  it("written up to Dec 4, writes nothing", () => {
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity()], frozenUntil: "2026-12-04" });

    expect(result).toEqual({ newOccurrences: [], notDoneIds: [], frozenUntil: "2026-12-04" });
  });

  it("written up to Dec 1, with Dec 2 already done, writes only Dec 3 and 4", () => {
    const occurrences = [row({ originDay: "2026-12-02", day: "2026-12-02", status: "done" })];
    const result = occurrenceRules.pastDaysToWrite({ ...base, occurrences, activities: [activity()], frozenUntil: "2026-12-01" });

    expect(days(result)).toEqual(["2026-12-03", "2026-12-04"]);
  });

  it("a pending row on Dec 3 (postponed, never confirmed) becomes not done", () => {
    const occurrences = [row({ id: "dec-3", originDay: "2026-12-03", day: "2026-12-03", status: "pending" })];
    const result = occurrenceRules.pastDaysToWrite({ ...base, occurrences, activities: [activity()], frozenUntil: "2026-12-01" });

    expect(result.notDoneIds).toEqual(["dec-3"]);
    expect(days(result)).toEqual(["2026-12-02", "2026-12-04"]);
  });

  it("rescheduled from Dec 2 to Dec 4 and not confirmed: the Dec 4 row becomes not done, Dec 2 stays rescheduled", () => {
    const occurrences = [
      row({ id: "dec-2", originDay: "2026-12-02", day: "2026-12-02", status: "rescheduled" }),
      row({ id: "moved", originDay: "2026-12-02", day: "2026-12-04", status: "pending", rescheduledFromId: "dec-2" }),
    ];
    const result = occurrenceRules.pastDaysToWrite({ ...base, occurrences, activities: [activity()], frozenUntil: "2026-12-01" });

    expect(result.notDoneIds).toEqual(["moved"]);
    expect(days(result)).toEqual(["2026-12-03", "2026-12-04"]);
  });

  it("a pending row on Dec 3 of a medicine ended on Dec 2 does not become not done", () => {
    const occurrences = [row({ id: "dec-3", originDay: "2026-12-03", day: "2026-12-03", status: "pending" })];
    const result = occurrenceRules.pastDaysToWrite({ ...base, occurrences, activities: [activity({ endedOn: "2026-12-02" })], frozenUntil: "2026-12-01" });

    expect(result.notDoneIds).toEqual([]);
  });

  it("a row moved to Monday Dec 7 stays pending", () => {
    const occurrences = [row({ id: "next-week", originDay: "2026-12-02", day: "2026-12-07", status: "pending", rescheduledFromId: "dec-2" })];
    const result = occurrenceRules.pastDaysToWrite({ ...base, occurrences, activities: [], frozenUntil: "2026-12-01" });

    expect(result.notDoneIds).toEqual([]);
  });

  it("on Monday, Wednesday and Friday since Nov 30, writes Mon Nov 30, Wed Dec 2 and Fri Dec 4", () => {
    const repeat: Activity["repeat"] = { kind: "weekdays", weekdays: [1, 3, 5], startOn: "2026-11-30", endOn: null };
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity({ repeat })], frozenUntil: "2026-11-29" });

    expect(days(result)).toEqual(["2026-11-30", "2026-12-02", "2026-12-04"]);
  });

  it("once on Dec 3, writes only Dec 3", () => {
    const repeat = { kind: "once", date: "2026-12-03" } as const;
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity({ repeat })], frozenUntil: "2026-12-01" });

    expect(days(result)).toEqual(["2026-12-03"]);
  });

  it("every day until Dec 3, written up to Dec 1, writes Dec 2 and 3 but not Dec 4", () => {
    const repeat = { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-03" } as const;
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity({ repeat })], frozenUntil: "2026-12-01" });

    expect(days(result)).toEqual(["2026-12-02", "2026-12-03"]);
  });

  it("ended on Dec 2, written up to Nov 30, writes Dec 1 and Dec 2: the day it ended still counts", () => {
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity({ endedOn: "2026-12-02" })], frozenUntil: "2026-11-30" });

    expect(days(result)).toEqual(["2026-12-01", "2026-12-02"]);
  });

  it("an afternoon activity is written with its period and no time", () => {
    const timing = { kind: "period", period: "afternoon" } as const;
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity({ timing })], frozenUntil: "2026-12-03" });

    expect(result.newOccurrences).toEqual([
      expect.objectContaining({ day: "2026-12-04", plannedTime: null, plannedPeriod: "afternoon" }),
    ]);
  });

  it("when the clock went back (written up to Dec 6), writes nothing and keeps Dec 6", () => {
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity()], frozenUntil: "2026-12-06" });

    expect(result).toEqual({ newOccurrences: [], notDoneIds: [], frozenUntil: "2026-12-06" });
  });

  it("with the day ending at 03:00, at 01:00 on Dec 5 the app day is still Dec 4, so it writes up to Dec 3", () => {
    const result = occurrenceRules.pastDaysToWrite({
      ...base,
      now: clock("2026-12-05", "01:00"),
      dayEnd: "03:00",
      activities: [activity()],
      frozenUntil: "2026-12-01",
    });

    expect(days(result)).toEqual(["2026-12-02", "2026-12-03"]);
    expect(result.frozenUntil).toBe("2026-12-03");
  });

  it("an activity created today, starting on Dec 5, writes nothing in the past", () => {
    const repeat = { kind: "daily", startOn: "2026-12-05", endOn: null } as const;
    const result = occurrenceRules.pastDaysToWrite({ ...base, activities: [activity({ repeat })], frozenUntil: "2026-12-01" });

    expect(result.newOccurrences).toEqual([]);
  });
});

describe("occurrenceRules.todayToWriteBeforeChange, on Saturday Dec 5", () => {
  const base = { occurrences: [], dayEnd: "00:00", periodStarts: defaultPeriodStarts };

  it("medicine at 08:00, not marked, at 09:00: writes Dec 5 at 08:00 as pending", () => {
    const result = occurrenceRules.todayToWriteBeforeChange({ ...base, activities: [activity()], now: saturdayMorning });

    expect(result).toEqual([
      {
        activityId: "medicine",
        originDay: "2026-12-05",
        day: "2026-12-05",
        plannedTime: "08:00",
        plannedPeriod: null,
        plannedToleranceMinutes: 15,
        time: "08:00",
        period: null,
        status: "pending",
        ...nothingDone,
      },
    ]);
  });

  it("medicine at 08:00, at 07:00: writes nothing, so today uses the new rule", () => {
    const result = occurrenceRules.todayToWriteBeforeChange({ ...base, activities: [activity()], now: clock("2026-12-05", "07:00") });

    expect(result).toEqual([]);
  });

  it("medicine already confirmed today: writes nothing", () => {
    const occurrences = [row({ originDay: "2026-12-05", day: "2026-12-05", status: "done" })];
    const result = occurrenceRules.todayToWriteBeforeChange({ ...base, occurrences, activities: [activity()], now: saturdayMorning });

    expect(result).toEqual([]);
  });

  it("medicine at 08:00, at 08:00 exactly: writes, because the time has come", () => {
    const result = occurrenceRules.todayToWriteBeforeChange({ ...base, activities: [activity()], now: clock("2026-12-05", "08:00") });

    expect(result).toHaveLength(1);
  });

  it("medicine at 08:00, at 08:05, still in the tolerance: writes, because the time has come", () => {
    const result = occurrenceRules.todayToWriteBeforeChange({ ...base, activities: [activity()], now: clock("2026-12-05", "08:05") });

    expect(result).toHaveLength(1);
  });

  it("a morning activity at 10:00: writes, because the morning has started", () => {
    const timing = { kind: "period", period: "morning" } as const;
    const result = occurrenceRules.todayToWriteBeforeChange({ ...base, activities: [activity({ timing })], now: clock("2026-12-05", "10:00") });

    expect(result).toEqual([expect.objectContaining({ plannedTime: null, plannedPeriod: "morning", status: "pending" })]);
  });

  it("an afternoon activity at 10:00: writes nothing, because the afternoon has not started", () => {
    const timing = { kind: "period", period: "afternoon" } as const;
    const result = occurrenceRules.todayToWriteBeforeChange({ ...base, activities: [activity({ timing })], now: clock("2026-12-05", "10:00") });

    expect(result).toEqual([]);
  });

  it("an activity that does not happen today: writes nothing", () => {
    const repeat = { kind: "once", date: "2026-12-06" } as const;
    const result = occurrenceRules.todayToWriteBeforeChange({ ...base, activities: [activity({ repeat })], now: saturdayMorning });

    expect(result).toEqual([]);
  });
});

describe("occurrenceRules.changeFromDay, medicine at 08:00 on Saturday Dec 5", () => {
  const base = { occurrences: [] as Occurrence[], dayEnd: "00:00", periodStarts: defaultPeriodStarts };

  it("at 07:00, the change already counts today", () => {
    expect(occurrenceRules.changeFromDay({ ...base, activity: activity(), now: clock("2026-12-05", "07:00") })).toBe("2026-12-05");
  });

  it("at 09:00, today keeps 08:00 and the change counts from Sunday Dec 6", () => {
    expect(occurrenceRules.changeFromDay({ ...base, activity: activity(), now: saturdayMorning })).toBe("2026-12-06");
  });

  it("at 07:00, but already done early today: the change counts from Sunday", () => {
    const occurrences = [row({ originDay: "2026-12-05", day: "2026-12-05", status: "done" })];

    expect(occurrenceRules.changeFromDay({ ...base, occurrences, activity: activity(), now: clock("2026-12-05", "07:00") })).toBe("2026-12-06");
  });

  it("at 09:00, one that only happens on Sunday Dec 6: the change counts today", () => {
    const repeat = { kind: "once", date: "2026-12-06" } as const;

    expect(occurrenceRules.changeFromDay({ ...base, activity: activity({ repeat }), now: saturdayMorning })).toBe("2026-12-05");
  });
});

describe("occurrenceRules.actionsFor, on Saturday Dec 5", () => {
  const today = "2026-12-05";
  const entry = (status: DayEntry["status"], occurrence: Occurrence | null = null): DayEntry => ({
    activity: activity(),
    occurrence,
    timing: activity().timing,
    status,
  });

  it("offers done now, done at another time, postpone, change time, change day and skip for a pending or late card today", () => {
    const open = ["doneNow", "doneAtTime", "postpone", "editThis", "reschedule", "skip"];

    expect(occurrenceRules.actionsFor({ entry: entry("pending"), day: today, today })).toEqual(open);
    expect(occurrenceRules.actionsFor({ entry: entry("late"), day: today, today })).toEqual(open);
  });

  it("offers no change of day for a medicine ended today, which has no day after it", () => {
    const ended = { ...entry("pending"), activity: activity({ endedOn: today }) };

    expect(occurrenceRules.actionsFor({ entry: ended, day: today, today })).not.toContain("reschedule");
  });

  it("offers no change of day for a medicine planned to end today", () => {
    const repeat = { kind: "daily", startOn: "2026-12-01", endOn: today } as const;
    const planned = { ...entry("pending"), activity: activity({ repeat }) };

    expect(occurrenceRules.actionsFor({ entry: planned, day: today, today })).not.toContain("reschedule");
  });

  it("offers a change of day for a medicine planned to end tomorrow", () => {
    const repeat = { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-06" } as const;
    const planned = { ...entry("pending"), activity: activity({ repeat }) };

    expect(occurrenceRules.actionsFor({ entry: planned, day: today, today })).toContain("reschedule");
  });

  it("offers postpone in the morning, but not in the evening, which has no period after it", () => {
    const inPeriod = (period: Period): DayEntry => ({ ...entry("pending"), timing: { kind: "period", period } });

    expect(occurrenceRules.actionsFor({ entry: inPeriod("morning"), day: today, today })).toContain("postpone");
    expect(occurrenceRules.actionsFor({ entry: inPeriod("evening"), day: today, today })).toEqual(["doneNow", "doneAtTime", "editThis", "reschedule", "skip"]);
  });

  it("offers undo for a card done or skipped today", () => {
    const done = row({ day: today, originDay: today, status: "done" });
    const skipped = row({ day: today, originDay: today, status: "skipped" });

    expect(occurrenceRules.actionsFor({ entry: entry("done", done), day: today, today })).toEqual(["undo"]);
    expect(occurrenceRules.actionsFor({ entry: entry("skipped", skipped), day: today, today })).toEqual(["undo"]);
  });

  describe("on Dec 4, which already passed", () => {
    const friday = "2026-12-04";
    const notDone = row({ day: friday, originDay: friday, status: "notDone" });

    it("offers done on time, done at another time and skip for the 08:00 medicine not done that day", () => {
      expect(occurrenceRules.actionsFor({ entry: entry("notDone", notDone), day: friday, today })).toEqual(["doneOnTime", "doneAtTime", "skip"]);
    });

    it("offers no done on time for a morning walk, which has no time", () => {
      const walk: DayEntry = { ...entry("notDone", notDone), timing: { kind: "period", period: "morning" } };

      expect(occurrenceRules.actionsFor({ entry: walk, day: friday, today })).toEqual(["doneAtTime", "skip"]);
    });

    it("offers nothing for a medicine done or skipped that day: it does not change any more", () => {
      const done = row({ day: friday, originDay: friday, status: "done" });
      const skipped = row({ day: friday, originDay: friday, status: "skipped" });

      expect(occurrenceRules.actionsFor({ entry: entry("done", done), day: friday, today })).toEqual([]);
      expect(occurrenceRules.actionsFor({ entry: entry("skipped", skipped), day: friday, today })).toEqual([]);
    });

    it("offers nothing for a not done card with no saved row, because there is nothing to correct", () => {
      expect(occurrenceRules.actionsFor({ entry: entry("notDone"), day: friday, today })).toEqual([]);
    });
  });

  it("offers done early, change time, change day and skip on Dec 6, the next medicine", () => {
    expect(occurrenceRules.actionsFor({ entry: entry("pending"), day: "2026-12-06", today })).toEqual(["doneEarly", "editThis", "reschedule", "skip"]);
  });

  it("offers no done early on Dec 7, because Dec 6 comes first", () => {
    expect(occurrenceRules.actionsFor({ entry: entry("pending"), day: "2026-12-07", today })).toEqual(["editThis", "reschedule", "skip"]);
  });

  it("offers undo for the Dec 6 medicine done early or skipped", () => {
    const doneEarly = row({ day: "2026-12-06", originDay: "2026-12-06", status: "done", doneEarly: true });
    const skipped = row({ day: "2026-12-06", originDay: "2026-12-06", status: "skipped" });

    expect(occurrenceRules.actionsFor({ entry: entry("done", doneEarly), day: "2026-12-06", today })).toEqual(["undo"]);
    expect(occurrenceRules.actionsFor({ entry: entry("skipped", skipped), day: "2026-12-06", today })).toEqual(["undo"]);
  });

  describe("for a card moved to another day", () => {
    const moved = (day: string, status: Occurrence["status"] = "pending"): DayEntry => ({
      ...entry("rescheduled", row({ id: day, day, originDay: day, status: "rescheduled" })),
      moved: row({ id: "moved", day: "2026-12-09", originDay: day, rescheduledFromId: day, status }),
    });

    it("offers go to the new day and undo the move for today's medicine moved to Dec 9", () => {
      expect(occurrenceRules.actionsFor({ entry: moved(today), day: today, today })).toEqual(["goToMoved", "undoReschedule"]);
    });

    it("offers only go to the new day when the Dec 9 one was already skipped", () => {
      expect(occurrenceRules.actionsFor({ entry: moved("2026-12-06", "skipped"), day: "2026-12-06", today })).toEqual(["goToMoved"]);
    });

    it("offers nothing on Dec 4, which already passed", () => {
      expect(occurrenceRules.actionsFor({ entry: moved("2026-12-04"), day: "2026-12-04", today })).toEqual([]);
    });
  });
});

describe("occurrenceRules.nextDayOf, after Saturday Dec 5", () => {
  const everyMonday = { kind: "weekdays" as const, weekdays: [1 as const], startOn: "2026-12-01", endOn: null };

  it("finds Monday Dec 7 for an activity every Monday", () => {
    expect(occurrenceRules.nextDayOf(activity({ repeat: everyMonday }), "2026-12-05")).toBe("2026-12-07");
  });

  it("finds nothing for an activity that ends on Dec 5", () => {
    expect(occurrenceRules.nextDayOf(activity({ endedOn: "2026-12-05" }), "2026-12-05")).toBeNull();
  });
});

describe("occurrenceRules.occurrencesDoneEarlyOn, Saturday Dec 5, day ending at 04:00", () => {
  const doneAt = (date: CalendarDate, time: ClockTime) => clock(date, time).toISOString();
  const early = (id: string, confirmedAt: string) =>
    row({ id, day: "2026-12-12", originDay: "2026-12-12", status: "done", doneEarly: true, confirmedAt });

  it("keeps the Dec 12 cleaning done on Dec 5 at 10:00", () => {
    const occurrences = [early("cleaning", doneAt("2026-12-05", "10:00"))];

    expect(occurrenceRules.occurrencesDoneEarlyOn({ occurrences, day: "2026-12-05", dayEnd: "04:00" }).map(({ id }) => id)).toEqual(["cleaning"]);
  });

  it("keeps one done on Dec 6 at 02:00, which still belongs to Dec 5", () => {
    const occurrences = [early("cleaning", doneAt("2026-12-06", "02:00"))];

    expect(occurrenceRules.occurrencesDoneEarlyOn({ occurrences, day: "2026-12-05", dayEnd: "04:00" })).toHaveLength(1);
  });

  it("keeps one done on Dec 6 at 03:30 in Manaus, when it is already 04:30 in São Paulo", () => {
    const occurrences = [{ ...early("cleaning", "2026-12-06T07:30:00.000Z"), confirmedTz: "America/Manaus" }];

    expect(occurrenceRules.occurrencesDoneEarlyOn({ occurrences, day: "2026-12-05", dayEnd: "04:00" })).toHaveLength(1);
  });

  it("leaves out one done on Dec 4, and one done on time", () => {
    const occurrences = [
      early("yesterday", doneAt("2026-12-04", "10:00")),
      { ...early("onTime", doneAt("2026-12-05", "10:00")), doneEarly: false },
    ];

    expect(occurrenceRules.occurrencesDoneEarlyOn({ occurrences, day: "2026-12-05", dayEnd: "04:00" })).toEqual([]);
  });
});

describe("occurrenceRules.firstDoneTime, Monday Dec 7 at 20:30, day ending at 04:00", () => {
  const at = (time: ClockTime) => ({ kind: "time" as const, time, toleranceMinutes: 15 });
  const monday = { ...mondayEvening, periodStarts: defaultPeriodStarts };

  it("starts at 08:00 for an activity at 08:00, which already passed", () => {
    expect(occurrenceRules.firstDoneTime({ ...monday, timing: at("08:00") })).toBe("08:00");
  });

  it("starts at 20:30 for an activity at 22:55, which did not come yet", () => {
    expect(occurrenceRules.firstDoneTime({ ...monday, timing: at("22:55") })).toBe("20:30");
  });

  it("starts at 20:30 for an activity at 01:00, which is later tonight", () => {
    expect(occurrenceRules.firstDoneTime({ ...monday, timing: at("01:00") })).toBe("20:30");
  });

  it("starts at 20:30 for an activity in the evening period", () => {
    expect(occurrenceRules.firstDoneTime({ ...monday, timing: { kind: "period", period: "evening" } })).toBe("20:30");
  });

  it("starts at the morning start for a morning walk not done on Sunday Dec 6", () => {
    const sunday = { ...monday, day: "2026-12-06" };

    expect(occurrenceRules.firstDoneTime({ ...sunday, timing: { kind: "period", period: "morning" } })).toBe(defaultPeriodStarts.morning);
  });

  it("starts at 08:00 for an 08:00 medicine not done on Sunday Dec 6", () => {
    const sunday = { ...monday, day: "2026-12-06" };

    expect(occurrenceRules.firstDoneTime({ ...sunday, timing: at("08:00") })).toBe("08:00");
  });
});

describe("occurrenceRules.isFutureTime, Monday Dec 7 at 20:30, day ending at 04:00", () => {
  it("19:10 and 20:30 already came", () => {
    expect(occurrenceRules.isFutureTime({ ...mondayEvening, time: "19:10" })).toBe(false);
    expect(occurrenceRules.isFutureTime({ ...mondayEvening, time: "20:30" })).toBe(false);
  });

  it("20:31 and 01:30 of tonight did not come yet", () => {
    expect(occurrenceRules.isFutureTime({ ...mondayEvening, time: "20:31" })).toBe(true);
    expect(occurrenceRules.isFutureTime({ ...mondayEvening, time: "01:30" })).toBe(true);
  });
});

describe("occurrenceRules.postponeTime, Monday Dec 7, day ending at 04:00", () => {
  it("at 20:30, 15 min on one at 08:00, already late, gives 20:45: it counts from now", () => {
    expect(occurrenceRules.postponeTime({ ...mondayEvening, time: "08:00", minutes: 15 })).toBe("20:45");
  });

  it("at 20:30, 15 min on one at 22:55, still to come, gives 23:10: it counts from its time", () => {
    expect(occurrenceRules.postponeTime({ ...mondayEvening, time: "22:55", minutes: 15 })).toBe("23:10");
  });

  it("at 23:50, 15 min on one at 23:50 gives 00:05 of tonight, still Monday", () => {
    expect(occurrenceRules.postponeTime({ ...mondayEvening, now: clock("2026-12-07", "23:50"), time: "23:50", minutes: 15 })).toBe("00:05");
  });

  it("at 03:50 of Tuesday Dec 8, still Monday, 5 min gives 03:55 and 10 min would pass the day end", () => {
    const night = { ...mondayEvening, now: clock("2026-12-08", "03:50"), time: "01:00" as const };

    expect(occurrenceRules.postponeTime({ ...night, minutes: 5 })).toBe("03:55");
    expect(occurrenceRules.postponeTime({ ...night, minutes: 10 })).toBeNull();
  });
});

describe("occurrenceRules.postponeFieldsOf", () => {
  const entryOf = (occurrence: Occurrence | null, timing: DayEntry["timing"]): DayEntry => ({
    activity: activity(),
    occurrence,
    timing,
    status: "pending",
  });

  it("a card not saved yet gives the activity time and 0 postpones", () => {
    const entry = entryOf(null, activity().timing);

    expect(occurrenceRules.postponeFieldsOf({ entry })).toEqual({ time: "08:00", period: null, postponeCount: 0 });
  });

  it("a card already postponed once, now at 20:45, gives 20:45 and 1 postpone", () => {
    const occurrence = row({ status: "pending", time: "20:45", postponeCount: 1 });
    const entry = entryOf(occurrence, { kind: "time", time: "20:45", toleranceMinutes: 15 });

    expect(occurrenceRules.postponeFieldsOf({ entry })).toEqual({ time: "20:45", period: null, postponeCount: 1 });
  });

  it("a card in the afternoon gives the afternoon and no time", () => {
    const entry = entryOf(null, { kind: "period", period: "afternoon" });

    expect(occurrenceRules.postponeFieldsOf({ entry })).toEqual({ time: null, period: "afternoon", postponeCount: 0 });
  });
});

describe("occurrenceRules.editFieldsOf", () => {
  const entryOf = (occurrence: Occurrence | null, timing: DayEntry["timing"]): DayEntry => ({
    activity: activity(),
    occurrence,
    timing,
    status: "pending",
  });

  it("a card not saved yet gives the activity time and no change", () => {
    expect(occurrenceRules.editFieldsOf({ entry: entryOf(null, activity().timing) })).toEqual({ time: "08:00", period: null, timeEditedAt: null });
  });

  it("a card already changed to 20:00 gives 20:00 and when it was changed", () => {
    const occurrence = row({ status: "pending", time: "20:00", timeEditedAt: "2026-12-05T12:00:00.000Z" });
    const entry = entryOf(occurrence, { kind: "time", time: "20:00", toleranceMinutes: 0 });

    expect(occurrenceRules.editFieldsOf({ entry })).toEqual({ time: "20:00", period: null, timeEditedAt: "2026-12-05T12:00:00.000Z" });
  });

  it("a card in the afternoon gives the afternoon and no time", () => {
    expect(occurrenceRules.editFieldsOf({ entry: entryOf(null, { kind: "period", period: "afternoon" }) })).toEqual({ time: null, period: "afternoon", timeEditedAt: null });
  });
});

describe("occurrenceRules.recordedNoteOf, for the 07:00 walk on Sunday Dec 13", () => {
  const sunday = "2026-12-13";
  const at = (date: CalendarDate, time: ClockTime) => clock(date, time).toISOString();
  const walk = (changes: Partial<Occurrence>) => row({ day: sunday, originDay: sunday, ...changes });
  const noteOf = (occurrence: Occurrence, dayEnd = "00:00") => occurrenceRules.recordedNoteOf({ occurrence, dayEnd });

  it("says it was recorded at 07:30 when done at 07:00 was marked at 07:30", () => {
    const occurrence = walk({ status: "done", confirmedAt: at(sunday, "07:00"), recordedAt: at(sunday, "07:30") });

    expect(noteOf(occurrence)).toEqual({ kind: "later", time: "07:30" });
  });

  it("says it was recorded at 07:01 when done at 07:00 was marked one minute later", () => {
    const occurrence = walk({ status: "done", confirmedAt: at(sunday, "07:00"), recordedAt: at(sunday, "07:01") });

    expect(noteOf(occurrence)).toEqual({ kind: "later", time: "07:01" });
  });

  it("says nothing when it was marked done at the moment it was done", () => {
    const occurrence = walk({ status: "done", confirmedAt: at(sunday, "07:05"), recordedAt: at(sunday, "07:05") });

    expect(noteOf(occurrence)).toBeNull();
  });

  it("says it was recorded on Dec 14 when Sunday was fixed on Monday", () => {
    const occurrence = walk({ status: "done", confirmedAt: at(sunday, "07:00"), recordedAt: at("2026-12-14", "22:10") });

    expect(noteOf(occurrence)).toEqual({ kind: "otherDay", day: "2026-12-14" });
  });

  it("says it was recorded on Dec 14 for a skip fixed on Monday", () => {
    expect(noteOf(walk({ status: "skipped", recordedAt: at("2026-12-14", "22:10") }))).toEqual({ kind: "otherDay", day: "2026-12-14" });
  });

  it("says nothing for a walk done and marked on Sunday at 23:30 in Manaus, when it is already Monday in São Paulo", () => {
    const moment = "2026-12-14T03:30:00.000Z";

    expect(noteOf(walk({ status: "done", confirmedAt: moment, recordedAt: moment, confirmedTz: "America/Manaus" }))).toBeNull();
  });

  it("says it was recorded at 08:30, the time in Manaus, for a walk done there at 07:00", () => {
    const occurrence = walk({ status: "done", confirmedAt: "2026-12-13T11:00:00.000Z", recordedAt: "2026-12-13T12:30:00.000Z", confirmedTz: "America/Manaus" });

    expect(noteOf(occurrence)).toEqual({ kind: "later", time: "08:30" });
  });

  it("says nothing for a skip on the same day", () => {
    expect(noteOf(walk({ status: "skipped", recordedAt: at(sunday, "06:50") }))).toBeNull();
  });

  it("says nothing for a skip made days before, on Friday Dec 11", () => {
    expect(noteOf(walk({ status: "skipped", recordedAt: at("2026-12-11", "20:00") }))).toBeNull();
  });

  it("says nothing for a walk done at 07:00 with no record time saved", () => {
    expect(noteOf(walk({ status: "done", confirmedAt: at(sunday, "07:00"), recordedAt: null }))).toBeNull();
  });

  it("says nothing for a walk that was not done", () => {
    expect(noteOf(walk({ status: "notDone" }))).toBeNull();
  });

  it("counts 01:00 on Monday as still Sunday when the day ends at 03:00", () => {
    const occurrence = walk({ status: "done", confirmedAt: at(sunday, "23:00"), recordedAt: at("2026-12-14", "01:00") });

    expect(noteOf(occurrence, "03:00")).toEqual({ kind: "later", time: "01:00" });
  });
});
