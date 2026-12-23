import { copyValuesOf, editValuesOf, newValuesOf } from "./activity-form-values";

import type { Activity } from "../../model/activities/activity-types";

const today = "2026-12-05";

const medicine: Activity = {
  id: "medicine",
  name: "Medicine",
  categoryId: "health",
  timing: { kind: "time", time: "08:00", toleranceMinutes: 30 },
  repeat: { kind: "weekdays", weekdays: [1, 3, 5], startOn: "2026-11-01", endOn: "2027-01-31" },
  reminder: { minutesBefore: 15 },
  createdAt: "2026-11-01T10:00:00.000Z",
  endedOn: null,
};

describe("newValuesOf, on Saturday Dec 5", () => {
  it("starts with today as the date of a one-off and as the start of a repetition", () => {
    expect(newValuesOf({ today })).toMatchObject({ date: today, startOn: today, endOn: null });
  });
});

describe("copyValuesOf, on Saturday Dec 5", () => {
  it("copies name, category, time, tolerance, reminder and weekdays of the medicine, starting today", () => {
    expect(copyValuesOf({ activity: medicine, today })).toEqual({
      name: "Medicine",
      categoryId: "health",
      timingKind: "time",
      time: "08:00",
      period: null,
      toleranceMinutes: 30,
      remindBeforeMinutes: 15,
      repeatKind: "weekdays",
      date: null,
      weekdays: [1, 3, 5],
      startOn: today,
      endOn: "2027-01-31",
    });
  });

  it("keeps an end on Dec 5, which is today", () => {
    const endsToday: Activity = { ...medicine, repeat: { kind: "daily", startOn: "2026-11-01", endOn: today } };

    expect(copyValuesOf({ activity: endsToday, today })).toMatchObject({ startOn: today, endOn: today });
  });

  it("leaves out an end on Dec 3, which already passed", () => {
    const ended: Activity = { ...medicine, repeat: { kind: "daily", startOn: "2026-11-01", endOn: "2026-12-03" } };

    expect(copyValuesOf({ activity: ended, today })).toMatchObject({ repeatKind: "daily", weekdays: [], startOn: today, endOn: null });
  });

  it("moves a one-off on Dec 1 to today, and keeps one on Dec 10", () => {
    const once = (date: string): Activity => ({ ...medicine, timing: { kind: "period", period: "evening" }, repeat: { kind: "once", date } });

    expect(copyValuesOf({ activity: once("2026-12-01"), today })).toMatchObject({ repeatKind: "once", date: today, period: "evening", time: null, toleranceMinutes: 15, remindBeforeMinutes: 0 });
    expect(copyValuesOf({ activity: once("2026-12-10"), today })).toMatchObject({ date: "2026-12-10" });
  });
});

describe("editValuesOf, on Saturday Dec 5", () => {
  it("keeps the dates of the medicine as they are, also the start on Nov 1", () => {
    expect(editValuesOf({ activity: medicine })).toEqual({
      name: "Medicine",
      categoryId: "health",
      timingKind: "time",
      time: "08:00",
      period: null,
      toleranceMinutes: 30,
      remindBeforeMinutes: 15,
      repeatKind: "weekdays",
      date: null,
      weekdays: [1, 3, 5],
      startOn: "2026-11-01",
      endOn: "2027-01-31",
    });
  });

  it("keeps a one-off on Dec 10 in the evening, with no start", () => {
    const once: Activity = { ...medicine, timing: { kind: "period", period: "evening" }, repeat: { kind: "once", date: "2026-12-10" } };

    expect(editValuesOf({ activity: once })).toMatchObject({ repeatKind: "once", date: "2026-12-10", period: "evening", time: null, startOn: null, weekdays: [] });
  });
});
