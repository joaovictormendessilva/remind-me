import { addDays } from "@/shared/utils/date-time";

import { seedScenarios } from "./seed-scenarios";

import { activityRules } from "../activities/activity-rules";
import { occurrenceRules } from "../occurrences/occurrence-rules";
import { scheduleRules } from "../schedule/schedule-rules";
import { defaultPeriodStarts } from "../settings/settings-constants";

const now = new Date(2026, 11, 10, 14, 0);
const today = "2026-12-10";
const clock = { now, dayEnd: "00:00", periodStarts: defaultPeriodStarts };
const scenarios = seedScenarios({ ...clock, categoryIds: ["health"] });
const activities = scenarios.map(({ activity }) => activity);
const occurrences = scenarios.flatMap((scenario) => scenario.occurrences);
const scenario = (number: number) => scenarios.find((item) => item.number === number)!;

const entryOf = (number: number, offset = 0) => {
  const day = addDays(today, offset);
  const entries = scheduleRules
    .daySections({ ...clock, activities, occurrences, frozenUntil: "2026-12-09", day })
    .flatMap((section) => section.entries)
    .filter(({ activity }) => activity.id === scenario(number).activity.id);

  return { day, entries };
};

const actionsOf = (number: number, offset = 0) => {
  const { day, entries } = entryOf(number, offset);

  return entries.flatMap((entry) => occurrenceRules.actionsFor({ entry, day, today }));
};

const activityActionsOf = (number: number) =>
  activityRules.actionsFor({ ...clock, activity: scenario(number).activity, occurrences: scenario(number).occurrences });

describe("seedScenarios on Thursday Dec 10 at 14:00", () => {
  it("gives every activity and row its own id", () => {
    const ids = [...activities, ...occurrences].map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("01 is open today, has done early tomorrow and not the day after", () => {
    expect(actionsOf(1)).toContain("doneNow");
    expect(actionsOf(1, 1)).toContain("doneEarly");
    expect(actionsOf(1, 2)).not.toContain("doneEarly");
  });

  it("02 is late today", () => {
    expect(entryOf(2).entries.map(({ status }) => status)).toEqual(["late"]);
  });

  it("05 is done today and offers only undo", () => {
    expect(actionsOf(5)).toEqual(["undo"]);
  });

  it("06 is moved from today to Dec 12, and today offers go to the day and undo the move", () => {
    expect(actionsOf(6)).toEqual(["goToMoved", "undoReschedule"]);
    expect(entryOf(6, 2).entries).toHaveLength(2);
  });

  it("07 and 08 can be deleted, but only 07 can be edited", () => {
    expect(activityActionsOf(7)).toEqual(["edit", "duplicate", "delete"]);
    expect(activityActionsOf(8)).toEqual(["duplicate", "delete"]);
  });

  it("09 offers done early on Dec 12", () => {
    expect(actionsOf(9, 2)).toContain("doneEarly");
  });

  it("10 is skipped tomorrow and offers undo", () => {
    expect(actionsOf(10, 1)).toEqual(["undo"]);
  });

  it("11 has a move to tomorrow that ending today undoes", () => {
    const ended = activityRules.checkEnd({ ...clock, activity: scenario(11).activity });

    expect(ended.ok && activityRules.movesAfterEnd(ended.activity, scenario(11).occurrences)).toHaveLength(1);
  });

  it("12 has 4 records", () => {
    expect(activityRules.recordCount(scenario(12).activity, scenario(12).occurrences)).toBe(4);
  });

  it("13 and 14 cannot be ended", () => {
    expect(activityActionsOf(13)).not.toContain("end");
    expect(activityActionsOf(14)).not.toContain("end");
  });
});
