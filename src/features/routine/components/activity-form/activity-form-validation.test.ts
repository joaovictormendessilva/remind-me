import type { ActivityFormValues } from "./activity-form-types";
import { activityFormSchema } from "./activity-form-validation";
import { emptyValues } from "./activity-form-values";

const meeting: ActivityFormValues = {
  ...emptyValues,
  name: "Meeting",
  categoryId: "work",
  timingKind: "time",
  time: "10:00",
  remindBeforeMinutes: 5,
  repeatKind: "once",
  date: "2026-12-22",
};

describe("activityFormSchema, the reminder of a meeting on Dec 22", () => {
  it("keeps the early reminder of a meeting at 10:00", () => {
    expect(activityFormSchema.parse(meeting).reminder).toEqual({ minutesBefore: 5 });
  });

  it("drops it when the meeting moves to the morning period, which has its own reminder", () => {
    const morning = { ...meeting, timingKind: "period" as const, time: null, period: "morning" as const };

    expect(activityFormSchema.parse(morning).reminder).toEqual({ minutesBefore: 0 });
  });
});

const walk: ActivityFormValues = { ...meeting, name: "Walk", repeatKind: "daily", date: null, startOn: "2026-12-22" };

const errorsOf = (values: ActivityFormValues) => {
  const result = activityFormSchema.safeParse(values);

  return result.success ? [] : result.error.issues.map(({ path, message }) => [path[0], message]);
};

describe("activityFormSchema, what the form asks for", () => {
  it("an empty form asks for the name, the category, the time and the repetition", () => {
    expect(errorsOf(emptyValues)).toEqual([
      ["name", "nameRequired"],
      ["categoryId", "categoryRequired"],
      ["timingKind", "timingRequired"],
      ["repeatKind", "repeatRequired"],
    ]);
  });

  it("a name with only spaces is asked again", () => {
    expect(errorsOf({ ...meeting, name: "   " })).toEqual([["name", "nameRequired"]]);
  });

  it("asks for the time of 'at a time' and the period of 'in a period'", () => {
    expect(errorsOf({ ...meeting, time: null })).toEqual([["time", "timeRequired"]]);
    expect(errorsOf({ ...meeting, timingKind: "period", time: null })).toEqual([["period", "periodRequired"]]);
  });

  it("asks for the date of a one-off activity", () => {
    expect(errorsOf({ ...meeting, date: null })).toEqual([["date", "dateRequired"]]);
  });

  it("asks for the start of a repeated activity, and at least one weekday", () => {
    expect(errorsOf({ ...walk, startOn: null })).toEqual([["startOn", "startRequired"]]);
    expect(errorsOf({ ...walk, repeatKind: "weekdays", startOn: null })).toEqual([
      ["weekdays", "weekdaysRequired"],
      ["startOn", "startRequired"],
    ]);
    expect(errorsOf({ ...walk, repeatKind: "weekdays", weekdays: [1] })).toEqual([]);
  });

  it("from Dec 22, an end on Dec 21 is blocked, and an end on Dec 22 or no end is allowed", () => {
    expect(errorsOf({ ...walk, endOn: "2026-12-21" })).toEqual([["endOn", "endBeforeStart"]]);
    expect(errorsOf({ ...walk, endOn: "2026-12-22" })).toEqual([]);
    expect(errorsOf({ ...walk, endOn: null })).toEqual([]);
  });

  it("a one-off activity ignores the dates left from a repetition", () => {
    expect(errorsOf({ ...meeting, startOn: "2026-12-22", endOn: "2026-12-21" })).toEqual([]);
  });
});

describe("activityFormSchema, the activity it creates", () => {
  it("a meeting at 10:00 on Dec 22, with the spaces around the name removed", () => {
    expect(activityFormSchema.parse({ ...meeting, name: " Meeting " })).toEqual({
      name: "Meeting",
      categoryId: "work",
      timing: { kind: "time", time: "10:00", toleranceMinutes: 15 },
      repeat: { kind: "once", date: "2026-12-22" },
      reminder: { minutesBefore: 5 },
    });
  });

  it("a walk every day in the morning, until Dec 31", () => {
    const values: ActivityFormValues = { ...walk, timingKind: "period", time: null, period: "morning", endOn: "2026-12-31" };

    expect(activityFormSchema.parse(values)).toMatchObject({
      timing: { kind: "period", period: "morning" },
      repeat: { kind: "daily", startOn: "2026-12-22", endOn: "2026-12-31" },
    });
  });

  it("a walk on Mondays and Fridays, with no end", () => {
    expect(activityFormSchema.parse({ ...walk, repeatKind: "weekdays", weekdays: [1, 5] }).repeat).toEqual({
      kind: "weekdays",
      weekdays: [1, 5],
      startOn: "2026-12-22",
      endOn: null,
    });
  });
});
