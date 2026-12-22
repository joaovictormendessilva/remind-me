import { activityChangeRules } from "./activity-change-rules";
import type { ActivityChange, FactChange } from "./activity-change-types";

import type { Activity } from "../activities/activity-types";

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

const once: Activity = { ...walk, id: "dentist", repeat: { kind: "once", date: "2026-12-18" } };

const changeOf = (fact: FactChange, changedAt: string): ActivityChange => ({ ...fact, id: changedAt, activityId: "walk", fromDay: changedAt.slice(0, 10), changedAt });

describe("activityChangeRules.factChanges, the 07:00 walk, every day since Dec 1", () => {
  it("logs nothing for a new name or category", () => {
    expect(activityChangeRules.factChanges({ before: walk, after: { ...walk, name: "Long walk", categoryId: "home" } })).toEqual([]);
  });

  it("logs the time 07:00 to 08:00, with the tolerance", () => {
    const timing = { kind: "time", time: "08:00", toleranceMinutes: 15 } as const;

    expect(activityChangeRules.factChanges({ before: walk, after: { ...walk, timing } })).toEqual([{ field: "timing", from: walk.timing, to: timing }]);
  });

  it("logs a tolerance of 15 to 5 minutes as a timing change", () => {
    const timing = { kind: "time", time: "07:00", toleranceMinutes: 5 } as const;

    expect(activityChangeRules.factChanges({ before: walk, after: { ...walk, timing } })).toEqual([{ field: "timing", from: walk.timing, to: timing }]);
  });

  it("logs every day to Mon, Wed and Fri, and the end on Dec 31, but not the same start", () => {
    const repeat: Activity["repeat"] = { kind: "weekdays", weekdays: [5, 1, 3], startOn: "2026-12-01", endOn: "2026-12-31" };

    expect(activityChangeRules.factChanges({ before: walk, after: { ...walk, repeat } })).toEqual([
      { field: "days", from: { kind: "daily" }, to: { kind: "weekdays", weekdays: [1, 3, 5] } },
      { field: "end", from: null, to: "2026-12-31" },
    ]);
  });

  it("logs nothing when the same weekdays come in another order", () => {
    const before: Activity = { ...walk, repeat: { kind: "weekdays", weekdays: [1, 3, 5], startOn: "2026-12-01", endOn: null } };
    const after: Activity = { ...walk, repeat: { kind: "weekdays", weekdays: [5, 3, 1], startOn: "2026-12-01", endOn: null } };

    expect(activityChangeRules.factChanges({ before, after })).toEqual([]);
  });

  it("logs a start moved from Dec 1 to Dec 3", () => {
    const repeat = { kind: "daily", startOn: "2026-12-03", endOn: null } as const;

    expect(activityChangeRules.factChanges({ before: walk, after: { ...walk, repeat } })).toEqual([{ field: "start", from: "2026-12-01", to: "2026-12-03" }]);
  });

  it("logs a one-off moved from Dec 18 to Dec 19, and nothing when it stays", () => {
    const repeat = { kind: "once", date: "2026-12-19" } as const;

    expect(activityChangeRules.factChanges({ before: once, after: { ...once, repeat } })).toEqual([{ field: "date", from: "2026-12-18", to: "2026-12-19" }]);
    expect(activityChangeRules.factChanges({ before: once, after: once })).toEqual([]);
  });
});

describe("activityChangeRules.ruleAtCreation", () => {
  it("is the rule itself when nothing changed", () => {
    expect(activityChangeRules.ruleAtCreation({ activity: walk, changes: [] })).toEqual(walk);
  });

  it("goes back to 07:00 after 07:00 to 08:00 on Dec 5 and 08:00 to 09:00 on Dec 10", () => {
    const now: Activity = { ...walk, timing: { kind: "time", time: "09:00", toleranceMinutes: 15 } };
    const changes = [
      changeOf({ field: "timing", from: { kind: "time", time: "08:00", toleranceMinutes: 15 }, to: now.timing }, "2026-12-10T09:00:00.000Z"),
      changeOf({ field: "timing", from: walk.timing, to: { kind: "time", time: "08:00", toleranceMinutes: 15 } }, "2026-12-05T09:00:00.000Z"),
    ];

    expect(activityChangeRules.ruleAtCreation({ activity: now, changes }).timing).toEqual(walk.timing);
  });

  it("goes back to every day from Dec 1 with no end, after days, start and end changed", () => {
    const now: Activity = { ...walk, repeat: { kind: "weekdays", weekdays: [1, 3], startOn: "2026-12-03", endOn: "2026-12-31" } };
    const changes = [
      changeOf({ field: "days", from: { kind: "daily" }, to: { kind: "weekdays", weekdays: [1, 3] } }, "2026-12-02T09:00:00.000Z"),
      changeOf({ field: "start", from: "2026-12-01", to: "2026-12-03" }, "2026-12-01T09:00:00.000Z"),
      changeOf({ field: "end", from: null, to: "2026-12-31" }, "2026-12-02T09:00:00.000Z"),
    ];

    expect(activityChangeRules.ruleAtCreation({ activity: now, changes })).toEqual(walk);
  });

  it("goes back to Dec 18 for a one-off moved to Dec 19", () => {
    const now: Activity = { ...once, repeat: { kind: "once", date: "2026-12-19" } };
    const changes = [changeOf({ field: "date", from: "2026-12-18", to: "2026-12-19" }, "2026-12-15T09:00:00.000Z")];

    expect(activityChangeRules.ruleAtCreation({ activity: now, changes })).toEqual(once);
  });
});
