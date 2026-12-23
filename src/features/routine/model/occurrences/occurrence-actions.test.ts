import { parseClockTime, toLocalDate, type CalendarDate, type ClockTime } from "@/shared/utils/date-time";

import { occurrenceActions } from "./occurrence-actions";
import type { NewOccurrence, Occurrence } from "./occurrence-types";

import type { Activity } from "../activities/activity-types";

const clock = (date: CalendarDate, time: ClockTime) => {
  const moment = toLocalDate(date);
  const { hours, minutes } = parseClockTime(time);
  moment.setHours(hours, minutes);

  return moment;
};

const saturday = "2026-12-05";
const now = clock(saturday, "09:00");
const base = { now, dayEnd: "00:00", timezone: "America/Sao_Paulo" };

const medicine: Activity = {
  id: "medicine",
  name: "Medicine",
  categoryId: "health",
  timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
  repeat: { kind: "daily", startOn: "2026-12-01", endOn: null },
  reminder: { minutesBefore: 0 },
  createdAt: "2026-12-01T10:00:00.000Z",
  endedOn: null,
};

const today = (changes: Partial<NewOccurrence> = {}): NewOccurrence => ({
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

const saved = (changes: Partial<Occurrence> = {}): Occurrence => ({ id: "row", ...today(), ...changes });

const onDay = (day: CalendarDate, changes: Partial<NewOccurrence> = {}) => today({ originDay: day, day, ...changes });

const reason = (result: { ok: boolean; reason?: string }) => (result.ok ? "ok" : result.reason);

describe("occurrenceActions.confirm, on Saturday Dec 5 at 09:00", () => {
  it("confirming at 09:00 makes it done at 09:00, with the timezone and the tap moment", () => {
    const result = occurrenceActions.confirm({ ...base, occurrence: today(), doneAt: now });

    expect(result).toEqual({
      ok: true,
      occurrence: today({
        status: "done",
        confirmedAt: now.toISOString(),
        confirmedTz: "America/Sao_Paulo",
        recordedAt: now.toISOString(),
      }),
    });
  });

  it("confirming with 07:50, before the planned time, is allowed and keeps the tap moment apart", () => {
    const doneAt = clock(saturday, "07:50");
    const result = occurrenceActions.confirm({ ...base, occurrence: today(), doneAt });

    expect(result).toEqual({
      ok: true,
      occurrence: expect.objectContaining({ confirmedAt: doneAt.toISOString(), recordedAt: now.toISOString() }),
    });
  });

  it("confirming with 10:00 is blocked: that time has not come", () => {
    expect(reason(occurrenceActions.confirm({ ...base, occurrence: today(), doneAt: clock(saturday, "10:00") }))).toBe("futureTime");
  });

  it("confirming with a time on Friday Dec 4 is blocked: it must be on the same day", () => {
    expect(reason(occurrenceActions.confirm({ ...base, occurrence: today(), doneAt: clock("2026-12-04", "20:00") }))).toBe("otherDay");
  });

  it("confirming one that is already done is blocked: undo it first", () => {
    expect(reason(occurrenceActions.confirm({ ...base, occurrence: today({ status: "done" }), doneAt: now }))).toBe("notPending");
  });

  it("with the day ending at 03:00, the 23:30 medicine taken at 00:20 on Sunday is confirmed on Saturday", () => {
    const doneAt = clock("2026-12-06", "00:20");
    const occurrence = today({ plannedTime: "23:30", time: "23:30" });
    const result = occurrenceActions.confirm({ ...base, now: doneAt, dayEnd: "03:00", occurrence, doneAt });

    expect(result).toEqual({ ok: true, occurrence: expect.objectContaining({ day: saturday, status: "done", confirmedAt: doneAt.toISOString() }) });
  });

  it("confirming Sunday's is blocked: a future day uses 'done early'", () => {
    expect(reason(occurrenceActions.confirm({ ...base, occurrence: onDay("2026-12-06"), doneAt: now }))).toBe("notToday");
  });
});

describe("occurrenceActions.doneEarly, on Friday Dec 4 at 15:00, cleaning every Saturday", () => {
  const friday = clock("2026-12-04", "15:00");
  const cleaning: Activity = { ...medicine, id: "cleaning", repeat: { kind: "weekdays", weekdays: [6], startOn: "2026-11-01", endOn: null } };
  const params = { ...base, now: friday, activity: cleaning };

  it("on Saturday Dec 5 (the next one), it is done on Saturday itself, at Friday 15:00", () => {
    const result = occurrenceActions.doneEarly({ ...params, occurrence: onDay(saturday, { activityId: "cleaning" }) });

    expect(result).toEqual({
      ok: true,
      occurrence: expect.objectContaining({ day: saturday, status: "done", confirmedAt: friday.toISOString(), doneEarly: true }),
    });
  });

  it("on Saturday Dec 12 is blocked: only the next one", () => {
    expect(reason(occurrenceActions.doneEarly({ ...params, occurrence: onDay("2026-12-12", { activityId: "cleaning" }) }))).toBe("notNextOccurrence");
  });

  it("on today's is blocked: today uses 'confirm'", () => {
    expect(reason(occurrenceActions.doneEarly({ ...params, occurrence: onDay("2026-12-04", { activityId: "cleaning" }) }))).toBe("notFutureDay");
  });
});

describe("occurrenceActions.postpone, on Saturday Dec 5", () => {
  it("at 09:00, 15 min moves it to 09:15, keeps 08:00 as planned and counts 1", () => {
    const result = occurrenceActions.postpone({ ...base, occurrence: today(), minutes: 15 });

    expect(result).toEqual({ ok: true, occurrence: today({ time: "09:15", postponeCount: 1 }) });
  });

  it("at 09:20, 10 more min moves it to 09:30 and counts 2", () => {
    const occurrence = today({ time: "09:15", postponeCount: 1 });
    const result = occurrenceActions.postpone({ ...base, now: clock(saturday, "09:20"), occurrence, minutes: 10 });

    expect(result).toEqual({ ok: true, occurrence: today({ time: "09:30", postponeCount: 2 }) });
  });

  it("at 09:00, 15 min on one at 10:00 moves it to 10:15: it counts from its time, not from now", () => {
    const result = occurrenceActions.postpone({ ...base, occurrence: today({ plannedTime: "10:00", time: "10:00" }), minutes: 15 });

    expect(result).toEqual({ ok: true, occurrence: expect.objectContaining({ time: "10:15", postponeCount: 1 }) });
  });

  it("at 23:50, 15 min is blocked: it would pass midnight, the day end", () => {
    const result = occurrenceActions.postpone({ ...base, now: clock(saturday, "23:50"), occurrence: today(), minutes: 15 });

    expect(reason(result)).toBe("pastDayEnd");
  });

  it("at 23:50, 10 min is blocked: 00:00 is already the next day", () => {
    const result = occurrenceActions.postpone({ ...base, now: clock(saturday, "23:50"), occurrence: today(), minutes: 10 });

    expect(reason(result)).toBe("pastDayEnd");
  });

  it("at 23:50, 5 min is allowed: 23:55 is still the same day", () => {
    const result = occurrenceActions.postpone({ ...base, now: clock(saturday, "23:50"), occurrence: today(), minutes: 5 });

    expect(result).toEqual({ ok: true, occurrence: expect.objectContaining({ time: "23:55" }) });
  });

  it("a morning activity moves to the afternoon", () => {
    const occurrence = today({ plannedTime: null, time: null, plannedPeriod: "morning", period: "morning" });
    const result = occurrenceActions.postpone({ ...base, occurrence, minutes: 15 });

    expect(result).toEqual({ ok: true, occurrence: expect.objectContaining({ plannedPeriod: "morning", period: "afternoon", postponeCount: 1 }) });
  });

  it("an evening activity is blocked: there is no period after it", () => {
    const occurrence = today({ plannedTime: null, time: null, plannedPeriod: "evening", period: "evening" });

    expect(reason(occurrenceActions.postpone({ ...base, occurrence, minutes: 15 }))).toBe("noNextPeriod");
  });

  it("Sunday's is blocked: only on the same day", () => {
    expect(reason(occurrenceActions.postpone({ ...base, occurrence: onDay("2026-12-06"), minutes: 15 }))).toBe("notToday");
  });

  it("one that is already done is blocked", () => {
    expect(reason(occurrenceActions.postpone({ ...base, occurrence: today({ status: "done" }), minutes: 15 }))).toBe("notPending");
  });
});

describe("occurrenceActions.undoPostpone, on Saturday Dec 5 at 09:00", () => {
  const previous = { time: "08:00" as const, period: null, postponeCount: 0 };
  const postponed = today({ time: "09:15", postponeCount: 1 });

  it("moved from 08:00 to 09:15, goes back to 08:00 and counts 0", () => {
    expect(occurrenceActions.undoPostpone({ ...base, occurrence: postponed, previous })).toEqual({ ok: true, occurrence: today() });
  });

  it("a morning activity moved to the afternoon goes back to the morning", () => {
    const occurrence = today({ time: null, period: "afternoon", postponeCount: 1 });
    const result = occurrenceActions.undoPostpone({ ...base, occurrence, previous: { time: null, period: "morning", postponeCount: 0 } });

    expect(result).toEqual({ ok: true, occurrence: expect.objectContaining({ time: null, period: "morning", postponeCount: 0 }) });
  });

  it("is blocked when it was postponed again after this one", () => {
    const occurrence = today({ time: "09:30", postponeCount: 2 });

    expect(reason(occurrenceActions.undoPostpone({ ...base, occurrence, previous }))).toBe("notLastPostpone");
  });

  it("is blocked when it was done after the postpone", () => {
    const occurrence = today({ time: "09:15", postponeCount: 1, status: "done" });

    expect(reason(occurrenceActions.undoPostpone({ ...base, occurrence, previous }))).toBe("notPending");
  });

  it("is blocked on Sunday Dec 6, when the day has passed", () => {
    const result = occurrenceActions.undoPostpone({ ...base, now: clock("2026-12-06", "09:00"), occurrence: postponed, previous });

    expect(reason(result)).toBe("notToday");
  });
});

describe("occurrenceActions.editThis, on Saturday Dec 5 at 09:00", () => {
  it("changing today's to 20:00 keeps 08:00 as planned and saves when it was changed", () => {
    const result = occurrenceActions.editThis({ ...base, occurrence: today(), timing: { kind: "time", time: "20:00" } });

    expect(result).toEqual({ ok: true, occurrence: today({ time: "20:00", timeEditedAt: now.toISOString() }) });
  });

  it("changing today's to the evening leaves it with no time", () => {
    const result = occurrenceActions.editThis({ ...base, occurrence: today(), timing: { kind: "period", period: "evening" } });

    expect(result).toEqual({ ok: true, occurrence: expect.objectContaining({ time: null, period: "evening", plannedTime: "08:00" }) });
  });

  it("one that is already done is blocked", () => {
    expect(reason(occurrenceActions.editThis({ ...base, occurrence: today({ status: "done" }), timing: { kind: "time", time: "20:00" } }))).toBe("notPending");
  });
});

describe("occurrenceActions.undoEditThis, on Saturday Dec 5 at 09:00", () => {
  const editedAt = "2026-12-05T12:00:00.000Z";
  const previous = { time: "08:00" as const, period: null, timeEditedAt: null };
  const edited = today({ time: "20:00", timeEditedAt: editedAt });

  it("changed from 08:00 to 20:00, goes back to 08:00 with no change saved", () => {
    expect(occurrenceActions.undoEditThis({ ...base, occurrence: edited, previous, editedAt })).toEqual({ ok: true, occurrence: today() });
  });

  it("a morning activity changed to the evening goes back to the morning", () => {
    const occurrence = today({ time: null, period: "evening", timeEditedAt: editedAt });
    const result = occurrenceActions.undoEditThis({ ...base, occurrence, previous: { time: null, period: "morning", timeEditedAt: null }, editedAt });

    expect(result).toEqual({ ok: true, occurrence: expect.objectContaining({ time: null, period: "morning", timeEditedAt: null }) });
  });

  it("is blocked when it was changed again after this one", () => {
    const occurrence = today({ time: "21:00", timeEditedAt: "2026-12-05T12:05:00.000Z" });

    expect(reason(occurrenceActions.undoEditThis({ ...base, occurrence, previous, editedAt }))).toBe("notLastEdit");
  });

  it("is blocked when it was done after the change", () => {
    const occurrence = today({ time: "20:00", timeEditedAt: editedAt, status: "done" });

    expect(reason(occurrenceActions.undoEditThis({ ...base, occurrence, previous, editedAt }))).toBe("notPending");
  });

  it("is blocked on Sunday Dec 6, when the day has passed", () => {
    const result = occurrenceActions.undoEditThis({ ...base, now: clock("2026-12-06", "09:00"), occurrence: edited, previous, editedAt });

    expect(reason(result)).toBe("pastDay");
  });
});

describe("occurrenceActions.reschedule, on Saturday Dec 5 at 09:00", () => {
  const wednesday = "2026-12-09";
  const params = { ...base, activity: medicine, occurrence: saved({ id: "sat" }), toDayOccurrences: [] };

  it("moving today's to Wednesday Dec 9 at 15:00 marks today as rescheduled and adds Wednesday at 15:00", () => {
    const result = occurrenceActions.reschedule({ ...params, toDay: wednesday, timing: { kind: "time", time: "15:00" } });

    expect(result).toEqual({
      ok: true,
      origin: saved({ id: "sat", status: "rescheduled" }),
      moved: today({ day: wednesday, plannedTime: "15:00", time: "15:00", recordedAt: now.toISOString(), rescheduledFromId: "sat" }),
    });
  });

  it("moving a morning activity to Wednesday afternoon plans it for the afternoon", () => {
    const occurrence = saved({ id: "sat", plannedTime: null, time: null, plannedPeriod: "morning", period: "morning" });
    const result = occurrenceActions.reschedule({ ...params, occurrence, toDay: wednesday, timing: { kind: "period", period: "afternoon" } });

    expect(result).toEqual(
      expect.objectContaining({ moved: expect.objectContaining({ plannedTime: null, plannedPeriod: "afternoon", period: "afternoon" }) }),
    );
  });

  it("moving to Wednesday at 08:00 is blocked: Wednesday already has the medicine at 08:00", () => {
    const result = occurrenceActions.reschedule({ ...params, toDay: wednesday, timing: { kind: "time", time: "08:00" } });

    expect(reason(result)).toBe("sameTimeTaken");
  });

  it("moving to Wednesday at 08:00 is allowed when Wednesday's medicine was moved away", () => {
    const toDayOccurrences = [saved({ id: "wed", originDay: wednesday, day: wednesday, status: "rescheduled" })];
    const result = occurrenceActions.reschedule({ ...params, toDayOccurrences, toDay: wednesday, timing: { kind: "time", time: "08:00" } });

    expect(reason(result)).toBe("ok");
  });

  it("moving to Thursday Dec 3 is blocked: it is in the past", () => {
    expect(reason(occurrenceActions.reschedule({ ...params, toDay: "2026-12-03", timing: { kind: "time", time: "15:00" } }))).toBe("pastDay");
  });

  it("moving to Wednesday is blocked when the medicine ended on Dec 5", () => {
    const ended = { ...medicine, endedOn: "2026-12-05" };

    expect(reason(occurrenceActions.reschedule({ ...params, activity: ended, toDay: wednesday, timing: { kind: "time", time: "15:00" } }))).toBe("afterEnd");
  });

  it("moving to Wednesday is blocked when the medicine is planned to end on Monday Dec 7", () => {
    const planned = { ...medicine, repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-07" } as const };

    expect(reason(occurrenceActions.reschedule({ ...params, activity: planned, toDay: wednesday, timing: { kind: "time", time: "15:00" } }))).toBe("afterEnd");
  });

  it("moving to Monday Dec 7, the planned end day, is allowed", () => {
    const planned = { ...medicine, repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-07" } as const };

    expect(reason(occurrenceActions.reschedule({ ...params, activity: planned, toDay: "2026-12-07", timing: { kind: "time", time: "15:00" } }))).toBe("ok");
  });

  it("one that is already done is blocked", () => {
    const occurrence = saved({ status: "done" });

    expect(reason(occurrenceActions.reschedule({ ...params, occurrence, toDay: wednesday, timing: { kind: "time", time: "15:00" } }))).toBe("notPending");
  });
});

describe("occurrenceActions.undoReschedule, on Saturday Dec 5 at 09:00", () => {
  const origin = saved({ id: "sat", status: "rescheduled" });
  const moved = saved({ id: "wed", day: "2026-12-09", time: "15:00", rescheduledFromId: "sat" });

  it("today's moved to Wednesday goes back to pending today", () => {
    expect(occurrenceActions.undoReschedule({ ...base, origin, moved })).toEqual({ ok: true, occurrence: saved({ id: "sat" }) });
  });

  it("is blocked when Wednesday's was already done", () => {
    expect(reason(occurrenceActions.undoReschedule({ ...base, origin, moved: { ...moved, status: "done" } }))).toBe("notPending");
  });

  it("is blocked when today's is not rescheduled anymore", () => {
    expect(reason(occurrenceActions.undoReschedule({ ...base, origin: saved({ id: "sat" }), moved }))).toBe("notRescheduled");
  });

  it("is blocked on Sunday Dec 6, when Saturday has passed", () => {
    expect(reason(occurrenceActions.undoReschedule({ ...base, now: clock("2026-12-06", "09:00"), origin, moved }))).toBe("pastDay");
  });
});

describe("occurrenceActions.skip, on Saturday Dec 5 at 09:00", () => {
  it("today's becomes skipped, with the tap moment", () => {
    expect(occurrenceActions.skip({ ...base, occurrence: today() })).toEqual({
      ok: true,
      occurrence: today({ status: "skipped", recordedAt: now.toISOString() }),
    });
  });

  it("Wednesday Dec 9's can be skipped ahead", () => {
    expect(occurrenceActions.skip({ ...base, occurrence: onDay("2026-12-09") })).toEqual({
      ok: true,
      occurrence: expect.objectContaining({ day: "2026-12-09", status: "skipped" }),
    });
  });

  it("one that is already done is blocked", () => {
    expect(reason(occurrenceActions.skip({ ...base, occurrence: today({ status: "done" }) }))).toBe("notPending");
  });

  it("Thursday Dec 3's, still pending, is blocked: a past day is corrected, not skipped", () => {
    expect(reason(occurrenceActions.skip({ ...base, occurrence: onDay("2026-12-03") }))).toBe("pastDay");
  });
});

describe("occurrenceActions.backToPending, on Saturday Dec 5 at 09:00", () => {
  it("today's done goes back to pending, and the confirmed time is cleared", () => {
    const occurrence = today({ status: "done", confirmedAt: now.toISOString(), confirmedTz: "America/Sao_Paulo", recordedAt: now.toISOString() });

    expect(occurrenceActions.backToPending({ ...base, occurrence })).toEqual({ ok: true, occurrence: today() });
  });

  it("today's skipped goes back to pending", () => {
    expect(occurrenceActions.backToPending({ ...base, occurrence: today({ status: "skipped", recordedAt: now.toISOString() }) })).toEqual({
      ok: true,
      occurrence: today(),
    });
  });

  it("Sunday's 'done early' can be undone too, so its undo button works", () => {
    const occurrence = onDay("2026-12-06", { status: "done", doneEarly: true, confirmedAt: now.toISOString() });

    expect(occurrenceActions.backToPending({ ...base, occurrence })).toEqual({ ok: true, occurrence: onDay("2026-12-06") });
  });

  it("Friday Dec 4's done is blocked: the past is read only", () => {
    expect(reason(occurrenceActions.backToPending({ ...base, occurrence: onDay("2026-12-04", { status: "done" }) }))).toBe("pastDay");
  });

  it("a pending one has nothing to undo", () => {
    expect(reason(occurrenceActions.backToPending({ ...base, occurrence: today() }))).toBe("notResolved");
  });
});

describe("occurrenceActions.backToNotDone, on Saturday Dec 5 at 09:00", () => {
  const thursday = "2026-12-03";

  it("Thursday Dec 3, corrected to done at 08:30, goes back to not done, and the times are cleared", () => {
    const occurrence = onDay(thursday, { status: "done", confirmedAt: now.toISOString(), confirmedTz: "America/Sao_Paulo", recordedAt: now.toISOString() });

    expect(occurrenceActions.backToNotDone({ ...base, occurrence })).toEqual({ ok: true, occurrence: onDay(thursday, { status: "notDone" }) });
  });

  it("Thursday Dec 3, corrected to skipped, goes back to not done", () => {
    const occurrence = onDay(thursday, { status: "skipped", recordedAt: now.toISOString() });

    expect(occurrenceActions.backToNotDone({ ...base, occurrence })).toEqual({ ok: true, occurrence: onDay(thursday, { status: "notDone" }) });
  });

  it("today's done is blocked: today goes back to pending", () => {
    expect(reason(occurrenceActions.backToNotDone({ ...base, occurrence: today({ status: "done" }) }))).toBe("notPastDay");
  });

  it("Thursday Dec 3 still not done has nothing to undo", () => {
    expect(reason(occurrenceActions.backToNotDone({ ...base, occurrence: onDay(thursday, { status: "notDone" }) }))).toBe("notResolved");
  });
});

describe("occurrenceActions.correctPastDay, on Saturday Dec 5 at 09:00", () => {
  const thursday = "2026-12-03";
  const notDone = onDay(thursday, { status: "notDone" });

  it("Thursday Dec 3, not done, confirmed with 08:30: done at 08:30, recorded on Dec 5", () => {
    const doneAt = clock(thursday, "08:30");
    const result = occurrenceActions.correctPastDay({ ...base, occurrence: notDone, result: "done", doneAt, doneDayEnd: "00:00" });

    expect(result).toEqual({
      ok: true,
      occurrence: onDay(thursday, {
        status: "done",
        confirmedAt: doneAt.toISOString(),
        confirmedTz: "America/Sao_Paulo",
        recordedAt: now.toISOString(),
      }),
    });
  });

  it("Thursday Dec 3, not done, skipped", () => {
    const result = occurrenceActions.correctPastDay({ ...base, occurrence: notDone, result: "skipped" });

    expect(result).toEqual({ ok: true, occurrence: onDay(thursday, { status: "skipped", recordedAt: now.toISOString() }) });
  });

  it("Thursday Dec 3 already done is blocked: the past is read only", () => {
    const result = occurrenceActions.correctPastDay({ ...base, occurrence: onDay(thursday, { status: "done" }), result: "skipped" });

    expect(reason(result)).toBe("notNotDone");
  });

  it("a Friday Dec 4 time for Thursday Dec 3 is blocked", () => {
    const result = occurrenceActions.correctPastDay({ ...base, occurrence: notDone, result: "done", doneAt: clock("2026-12-04", "08:30"), doneDayEnd: "00:00" });

    expect(reason(result)).toBe("otherDay");
  });

  it("00:30 of Friday counts for Thursday Dec 3 when that day ended at 03:00, even if days now end at midnight", () => {
    const doneAt = clock("2026-12-04", "00:30");
    const correct = (doneDayEnd: string) => occurrenceActions.correctPastDay({ ...base, occurrence: notDone, result: "done", doneAt, doneDayEnd });

    expect(correct("03:00").ok).toBe(true);
    expect(reason(correct("00:00"))).toBe("otherDay");
  });

  it("today's is blocked: today uses 'confirm'", () => {
    expect(reason(occurrenceActions.correctPastDay({ ...base, occurrence: today({ status: "notDone" }), result: "skipped" }))).toBe("notPastDay");
  });
});
