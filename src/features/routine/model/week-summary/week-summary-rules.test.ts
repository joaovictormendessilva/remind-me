import { parseClockTime, toLocalDate, weekOf, type CalendarDate, type ClockTime } from "@/shared/utils/date-time";

import { weekSummaryRules } from "./week-summary-rules";

import type { Activity } from "../activities/activity-types";
import type { Category } from "../categories/category-types";
import { occurrenceActions } from "../occurrences/occurrence-actions";
import type { Occurrence } from "../occurrences/occurrence-types";
import type { DatedEntry } from "../schedule/schedule-rules";
import { defaultPeriodStarts } from "../settings/settings-constants";
import type { AppDay } from "../settings/settings-types";

const clock = (date: CalendarDate, time: ClockTime) => {
  const moment = toLocalDate(date);
  const { hours, minutes } = parseClockTime(time);
  moment.setHours(hours, minutes);

  return moment;
};

const daily = (id: string, time: ClockTime): Activity => ({
  id,
  name: id,
  categoryId: null,
  timing: { kind: "time", time, toleranceMinutes: 15 },
  repeat: { kind: "daily", startOn: "2026-12-01", endOn: null },
  reminder: { minutesBefore: 0 },
  createdAt: "2026-12-01T10:00:00.000Z",
  endedOn: null,
});

const medicine = daily("medicine", "08:00");
const walk = daily("walk", "07:00");
const english: Activity = { ...daily("english", "19:00"), repeat: { kind: "weekdays", weekdays: [1, 3, 5], startOn: "2026-12-01", endOn: null } };
const reading: Activity = { ...daily("reading", "19:00"), timing: { kind: "period", period: "evening" } };

const row = (activity: Activity, day: AppDay, changes: Partial<Occurrence> = {}): Occurrence => ({
  id: `${activity.id}-${day}`,
  activityId: activity.id,
  originDay: day,
  day,
  plannedTime: activity.timing.kind === "time" ? activity.timing.time : null,
  plannedPeriod: activity.timing.kind === "period" ? activity.timing.period : null,
  plannedToleranceMinutes: activity.timing.kind === "time" ? activity.timing.toleranceMinutes : null,
  time: activity.timing.kind === "time" ? activity.timing.time : null,
  period: activity.timing.kind === "period" ? activity.timing.period : null,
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

const doneAt = (activity: Activity, day: AppDay, time: ClockTime, changes: Partial<Occurrence> = {}) =>
  row(activity, day, { status: "done", confirmedAt: clock(day, time).toISOString(), ...changes });

const week = weekOf("2026-12-19", 0);
const anaRows = [
  doneAt(medicine, "2026-12-13", "08:05"),
  doneAt(medicine, "2026-12-14", "08:40"),
  row(medicine, "2026-12-15", { status: "skipped" }),
  doneAt(medicine, "2026-12-16", "08:00"),
  doneAt(medicine, "2026-12-17", "08:10"),
  doneAt(medicine, "2026-12-18", "07:55"),
  doneAt(walk, "2026-12-13", "07:00"),
  row(walk, "2026-12-14"),
  doneAt(walk, "2026-12-15", "07:10"),
  doneAt(walk, "2026-12-16", "07:15"),
  doneAt(walk, "2026-12-17", "07:50"),
  doneAt(walk, "2026-12-18", "07:00"),
  doneAt(walk, "2026-12-19", "07:05"),
  doneAt(english, "2026-12-14", "19:40"),
  row(english, "2026-12-16", { status: "skipped" }),
  doneAt(english, "2026-12-18", "19:00"),
];
const base = {
  activities: [medicine, walk, english],
  occurrences: anaRows,
  frozenUntil: "2026-12-18",
  now: clock("2026-12-19", "10:00"),
  dayEnd: "00:00",
  periodStarts: defaultPeriodStarts,
  pastDayClocks: [],
  days: week,
};
const namesOf = (entries: DatedEntry[]) => entries.map(({ activity, day }) => `${activity.id} ${day}`).sort();

describe("weekSummaryRules.weekSummary, the week of Sunday Dec 13 to Saturday Dec 19, on Saturday at 10:00", () => {
  const summary = weekSummaryRules.weekSummary(base);

  it("counts 10 done on time, including the walk at 07:15, the last minute of its 15 min", () => {
    expect(summary.doneOnTime).toHaveLength(10);
    expect(namesOf(summary.doneOnTime)).toContain("walk 2026-12-16");
  });

  it("counts 13 done out of 14, leaving the 2 skipped and today's open medicine out", () => {
    expect(summary.done).toBe(13);
    expect(summary.counted).toBe(14);
  });

  it("lists the medicine and English on Monday and the walk on Thursday as done late", () => {
    expect(namesOf(summary.doneLate)).toEqual(["english 2026-12-14", "medicine 2026-12-14", "walk 2026-12-17"]);
  });

  it("lists only Monday's walk as not done, and not today's medicine, still open at 10:00", () => {
    expect(namesOf(summary.notDone)).toEqual(["walk 2026-12-14"]);
  });

  it("lists the medicine on Tuesday and English on Wednesday as skipped", () => {
    expect(namesOf(summary.skipped)).toEqual(["english 2026-12-16", "medicine 2026-12-15"]);
  });

  it("counts the morning as 9 of 11 on time out of 12, nothing in the afternoon, and the evening as 1 of 2", () => {
    expect(summary.periods).toEqual([
      { period: "morning", doneOnTime: 9, done: 11, counted: 12 },
      { period: "afternoon", doneOnTime: 0, done: 0, counted: 0 },
      { period: "evening", doneOnTime: 1, done: 2, counted: 2 },
    ]);
  });

  it("marks Monday as missing, the days with all done, and nothing for today, with the medicine still open", () => {
    expect(summary.dayMarks).toEqual({
      "2026-12-13": "allDone",
      "2026-12-14": "missing",
      "2026-12-15": "allDone",
      "2026-12-16": "allDone",
      "2026-12-17": "allDone",
      "2026-12-18": "allDone",
      "2026-12-19": null,
    });
  });
});

describe("weekSummaryRules.weekSummary, measured against the planned time", () => {
  const only = (occurrences: Occurrence[], activities = [medicine]) =>
    weekSummaryRules.weekSummary({ ...base, activities, occurrences, days: ["2026-12-18"] });

  it("counts the 08:00 medicine postponed to 08:30 and done at 08:30 as late", () => {
    const postponed = doneAt(medicine, "2026-12-18", "08:30", { time: "08:30", postponeCount: 1 });

    expect(only([postponed]).doneLate).toHaveLength(1);
  });

  it("counts the medicine moved to 09:00 with edit this, done at 09:10, as on time", () => {
    const edited = doneAt(medicine, "2026-12-18", "09:10", { time: "09:00", timeEditedAt: clock("2026-12-18", "07:00").toISOString() });

    expect(only([edited]).doneOnTime).toHaveLength(1);
  });

  it("keeps Friday's 07:10 walk on time after the tolerance goes from 15 to 5 min", () => {
    const shorter: Activity = { ...walk, timing: { kind: "time", time: "07:00", toleranceMinutes: 5 } };

    expect(only([doneAt(walk, "2026-12-18", "07:10")], [shorter]).doneOnTime).toHaveLength(1);
  });

  it("keeps Friday's 07:10 walk on time after the walk changes from 07:00 to the evening", () => {
    const evening: Activity = { ...walk, timing: { kind: "period", period: "evening" } };

    expect(only([doneAt(walk, "2026-12-18", "07:10")], [evening]).doneOnTime).toHaveLength(1);
  });

  it("measures Tuesday's 07:00 walk, moved to Friday at 19:00, against 19:00, in the evening", () => {
    const rescheduled = occurrenceActions.reschedule({
      occurrence: row(walk, "2026-12-15", { status: "pending" }),
      activity: walk,
      toDay: "2026-12-18",
      timing: { kind: "time", time: "19:00" },
      toDayOccurrences: [],
      now: clock("2026-12-15", "06:00"),
      dayEnd: "00:00",
    });

    if (!rescheduled.ok) throw new Error(rescheduled.reason);

    const summary = only([{ ...rescheduled.moved, id: "moved", status: "done", confirmedAt: clock("2026-12-18", "19:05").toISOString() }], [walk]);

    expect(summary.doneOnTime).toHaveLength(1);
    expect(summary.periods.map(({ counted }) => counted)).toEqual([0, 0, 1]);
  });

  it("keeps the 08:00 medicine done at 08:10 in Manaus on time, and at 08:40 late, on a phone in another time zone", () => {
    const inManaus = (confirmedAt: string) => doneAt(medicine, "2026-12-18", "08:00", { confirmedAt, confirmedTz: "America/Manaus" });

    expect(only([inManaus("2026-12-18T12:10:00.000Z")]).doneOnTime).toHaveLength(1);
    expect(only([inManaus("2026-12-18T12:40:00.000Z")]).doneLate).toHaveLength(1);
  });

  it("keeps the evening reading done at 23:30 in Manaus on time, when it is already Saturday in São Paulo", () => {
    const done = doneAt(reading, "2026-12-18", "23:30", { confirmedAt: "2026-12-19T03:30:00.000Z", confirmedTz: "America/Manaus" });

    expect(only([done], [reading]).doneOnTime).toHaveLength(1);
  });

  it("counts Friday's medicine done early on Thursday at 20:00 as on time", () => {
    const early = doneAt(medicine, "2026-12-18", "08:00", { confirmedAt: clock("2026-12-17", "20:00").toISOString(), doneEarly: true });

    expect(only([early]).doneOnTime).toHaveLength(1);
  });

  it("counts an evening reading done at 23:30 as on time, and one done at 00:30 on the next day as late", () => {
    const inTime = doneAt(reading, "2026-12-18", "23:30");
    const nextDay = doneAt(reading, "2026-12-18", "23:30", { confirmedAt: clock("2026-12-19", "00:30").toISOString() });

    expect(only([inTime], [reading]).doneOnTime).toHaveLength(1);
    expect(only([nextDay], [reading]).doneLate).toHaveLength(1);
  });

  it("counts the reading done at 00:30 as on time when the day ends at 03:00, because it is still Friday", () => {
    const afterMidnight = doneAt(reading, "2026-12-18", "23:30", { confirmedAt: clock("2026-12-19", "00:30").toISOString() });
    const summary = weekSummaryRules.weekSummary({ ...base, activities: [reading], occurrences: [afterMidnight], days: ["2026-12-18"], dayEnd: "03:00" });

    expect(summary.doneOnTime).toHaveLength(1);
  });

  it("puts a morning medicine done in the evening in the morning count, where it was planned", () => {
    expect(only([doneAt(medicine, "2026-12-18", "20:00")]).periods[0]).toEqual({ period: "morning", doneOnTime: 0, done: 1, counted: 1 });
  });
});

describe("weekSummaryRules.weekSummary, a week with only the medicine", () => {
  it("leaves Tuesday unmarked when the only medicine of the day was skipped", () => {
    const summary = weekSummaryRules.weekSummary({ ...base, activities: [medicine], occurrences: [row(medicine, "2026-12-15", { status: "skipped" })], days: ["2026-12-15"] });

    expect(summary.dayMarks["2026-12-15"]).toBeNull();
  });
});

describe("weekSummaryRules.weekSummary, on Wednesday Dec 16 at 10:00", () => {
  it("leaves Thursday to Saturday unmarked and counts nothing for them", () => {
    const summary = weekSummaryRules.weekSummary({
      ...base,
      occurrences: anaRows.filter(({ day }) => day <= "2026-12-15"),
      frozenUntil: "2026-12-15",
      now: clock("2026-12-16", "10:00"),
    });

    expect(summary.dayMarks["2026-12-17"]).toBeNull();
    expect(summary.dayMarks["2026-12-19"]).toBeNull();
    expect(summary.doneOnTime.length + summary.doneLate.length + summary.notDone.length).toBe(6);
  });
});

describe("weekSummaryRules.categoryCounts, the same week, with the medicine and the walk in Health and English in Studies", () => {
  const studies: Category = { id: "studies", name: "Studies", color: "blue", icon: "book-open" };
  const work: Category = { id: "work", name: "Work", color: "amber", icon: "briefcase" };
  const health: Category = { id: "health", name: "Health", color: "sage", icon: "pill" };
  const categories = [studies, work, health];
  const inHealth = [medicine, walk].map((activity) => ({ ...activity, categoryId: "health" }));
  const summaryOf = (activities: Activity[]) => weekSummaryRules.weekSummary({ ...base, activities });

  it("counts Studies as 2 of 2 and Health as 11 of 12, late ones included, in the order of the list, without Work", () => {
    const summary = summaryOf([...inHealth, { ...english, categoryId: "studies" }]);

    expect(weekSummaryRules.categoryCounts({ summary, categories })).toEqual([
      { category: studies, done: 2, counted: 2 },
      { category: health, done: 11, counted: 12 },
    ]);
  });

  it("puts English without a category last", () => {
    const summary = summaryOf([english, ...inHealth]);

    expect(weekSummaryRules.categoryCounts({ summary, categories })).toEqual([
      { category: health, done: 11, counted: 12 },
      { category: undefined, done: 2, counted: 2 },
    ]);
  });

  it("shows no category in a week with only a skipped medicine", () => {
    const summary = weekSummaryRules.weekSummary({ ...base, activities: inHealth, occurrences: [row(medicine, "2026-12-15", { status: "skipped" })], days: ["2026-12-15"], frozenUntil: "2026-12-15" });

    expect(weekSummaryRules.categoryCounts({ summary, categories })).toEqual([]);
  });
});

describe("weekSummaryRules.activityCounts, the same week", () => {
  const countsOf = (changes: Partial<typeof base>) =>
    weekSummaryRules.activityCounts({ summary: weekSummaryRules.weekSummary({ ...base, ...changes }), dayEnd: "00:00", periodStarts: defaultPeriodStarts });

  it("lists the walk at 07:00, the medicine at 08:00 and English at 19:00, in the order of the day, with their counts", () => {
    const counts = countsOf({ activities: [english, medicine, walk] });

    expect(counts.map(({ activity, done, counted }) => [activity.id, done, counted])).toEqual([
      ["walk", 6, 7],
      ["medicine", 5, 5],
      ["english", 2, 2],
    ]);
  });

  it("marks Monday's walk as not done, the skipped days with a skip, and leaves today's open medicine without a mark", () => {
    const [walkCount, medicineCount, englishCount] = countsOf({});

    expect(walkCount.marks["2026-12-14"]).toBe("notDone");
    expect(walkCount.marks["2026-12-17"]).toBe("done");
    expect(medicineCount.marks["2026-12-15"]).toBe("skipped");
    expect(medicineCount.marks["2026-12-19"]).toBeUndefined();
    expect(englishCount.marks).toEqual({ "2026-12-14": "done", "2026-12-16": "skipped", "2026-12-18": "done" });
  });

  it("keeps English that was only skipped in the list, with nothing counted", () => {
    const counts = countsOf({ activities: [english], occurrences: [row(english, "2026-12-16", { status: "skipped" })] });

    expect(counts).toHaveLength(1);
    expect(counts[0]).toMatchObject({ done: 0, counted: 0, marks: { "2026-12-16": "skipped" } });
  });

  it("leaves out the reading that is still open today", () => {
    expect(countsOf({ activities: [{ ...reading, repeat: { kind: "once", date: "2026-12-19" } }], occurrences: [] })).toEqual([]);
  });

  it("shows the walk at 07:00, the time of that week, after it changes to the evening", () => {
    const evening: Activity = { ...walk, timing: { kind: "period", period: "evening" } };
    const occurrences = anaRows.filter(({ day }) => day <= "2026-12-18");

    expect(countsOf({ activities: [evening], occurrences })[0].timing).toEqual({ kind: "time", time: "07:00", toleranceMinutes: 15 });
  });

  it("keeps the medicine at 08:00 when only Friday was edited to 09:00, or only Friday came from another day", () => {
    const thursday = doneAt(medicine, "2026-12-17", "08:00");
    const edited = doneAt(medicine, "2026-12-18", "09:00", { time: "09:00", timeEditedAt: clock("2026-12-18", "07:00").toISOString() });
    const moved = doneAt(medicine, "2026-12-18", "20:00", { time: "20:00", plannedTime: "20:00", rescheduledFromId: "other" });

    expect(countsOf({ activities: [medicine], occurrences: [thursday, edited] })[0].timing).toMatchObject({ time: "08:00" });
    expect(countsOf({ activities: [medicine], occurrences: [thursday, moved] })[0].timing).toMatchObject({ time: "08:00" });
  });

  it("keeps the medicine at 08:00 when it was postponed to 08:30", () => {
    const postponed = doneAt(medicine, "2026-12-18", "08:30", { time: "08:30", postponeCount: 1 });

    expect(countsOf({ activities: [medicine], occurrences: [postponed] })[0].timing).toMatchObject({ time: "08:00" });
  });

  it("shows the medicine at 09:00, the newest time, when it changes from 08:00 to 09:00 on Friday", () => {
    const occurrences = [
      doneAt(medicine, "2026-12-17", "08:00"),
      doneAt(medicine, "2026-12-18", "09:00", { time: "09:00", plannedTime: "09:00" }),
    ];

    expect(countsOf({ activities: [medicine], occurrences })[0].timing).toMatchObject({ time: "09:00" });
  });

  it("marks Friday as not done when one medicine of the day was done and the one moved there was not", () => {
    const occurrences = [doneAt(medicine, "2026-12-18", "08:00"), row(medicine, "2026-12-18", { id: "moved", originDay: "2026-12-17", rescheduledFromId: "other" })];

    expect(countsOf({ activities: [medicine], occurrences })[0]).toMatchObject({ done: 1, counted: 2, marks: { "2026-12-18": "notDone" } });
  });

  it("puts the evening reading, from 18:00, before English at 19:00, and the 00:30 stretching last when the day ends at 03:00", () => {
    const stretching = daily("stretching", "00:30");
    const activities = [stretching, english, reading];
    const occurrences = activities.map((activity) => doneAt(activity, "2026-12-18", "19:00"));
    const summary = weekSummaryRules.weekSummary({ ...base, activities, occurrences, dayEnd: "03:00" });
    const counts = weekSummaryRules.activityCounts({ summary, dayEnd: "03:00", periodStarts: defaultPeriodStarts });

    expect(counts.map(({ activity }) => activity.id)).toEqual(["reading", "english", "stretching"]);
  });
});

describe("weekSummaryRules.weekSummary, reading in the evening, done on Tuesday Dec 15 at 18:30 and on Thursday Dec 17 at 18:30", () => {
  const occurrences = [doneAt(reading, "2026-12-15", "18:30"), doneAt(reading, "2026-12-17", "18:30")];
  const gym: Activity = { ...reading, id: "gym", timing: { kind: "period", period: "afternoon" } };
  const params = { ...base, activities: [gym], occurrences: occurrences.map((item) => ({ ...item, activityId: "gym", plannedPeriod: "afternoon" as const, period: "afternoon" as const })) };
  const nightAt19 = { ...defaultPeriodStarts, evening: "19:00" };

  it("both are after the afternoon while the evening starts at 18:00", () => {
    expect(weekSummaryRules.weekSummary(params).doneLate).toHaveLength(2);
  });

  it("when the evening moves to 19:00 on Thursday, Tuesday stays late and Thursday is on time", () => {
    const pastDayClocks = [{ until: "2026-12-16", dayEnd: "00:00", periodStarts: defaultPeriodStarts }];
    const summary = weekSummaryRules.weekSummary({ ...params, periodStarts: nightAt19, pastDayClocks });

    expect(namesOf(summary.doneLate)).toEqual(["gym 2026-12-15"]);
    expect(namesOf(summary.doneOnTime)).toEqual(["gym 2026-12-17"]);
  });

  it("an activity at 18:30 counts in the period it had on each day", () => {
    const class1830 = daily("class", "18:30");
    const pastDayClocks = [{ until: "2026-12-16", dayEnd: "00:00", periodStarts: defaultPeriodStarts }];
    const { periods } = weekSummaryRules.weekSummary({
      ...base,
      activities: [class1830],
      occurrences: [doneAt(class1830, "2026-12-15", "18:30"), doneAt(class1830, "2026-12-17", "18:30")],
      periodStarts: nightAt19,
      pastDayClocks,
    });

    expect(periods.map(({ period, done }) => [period, done])).toEqual([["morning", 0], ["afternoon", 1], ["evening", 1]]);
  });
});
