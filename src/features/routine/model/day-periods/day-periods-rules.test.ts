import { parseClockTime, toLocalDate, type CalendarDate, type ClockTime } from "@/shared/utils/date-time";

import { dayPeriodsRules } from "./day-periods-rules";
import type { DayTimeField } from "./day-periods-types";

import { defaultSettings } from "../settings/settings-constants";
import type { Settings } from "../settings/settings-types";

const clock = (date: CalendarDate, time: ClockTime) => {
  const moment = toLocalDate(date);
  const { hours, minutes } = parseClockTime(time);
  moment.setHours(hours, minutes);

  return moment;
};

const dayEnd: DayTimeField = { kind: "dayEnd" };
const start = (period: "morning" | "afternoon" | "evening"): DayTimeField => ({ kind: "start", period });
const alert = (period: "morning" | "afternoon" | "evening"): DayTimeField => ({ kind: "alert", period });
const lateNights: Settings = { ...defaultSettings, dayEnd: "03:00" };
const monday = clock("2027-01-04", "10:00");

const change = (field: DayTimeField, time: ClockTime, settings: Settings = defaultSettings, now = monday) => {
  const result = dayPeriodsRules.change({ settings, field, time, now });

  if (!result.ok) throw new Error(result.reason);

  return result;
};

describe("dayPeriodsRules.rangeOf, morning 06:00, afternoon 12:00, evening 18:00", () => {
  it.each([
    ["the morning starts after the day ends and before the afternoon", start("morning"), "00:00", "11:55"],
    ["the afternoon starts between the other two", start("afternoon"), "06:05", "17:55"],
    ["the evening starts before midnight", start("evening"), "12:05", "23:55"],
    ["the morning reminder comes inside the morning", alert("morning"), "06:00", "11:55"],
    ["the evening reminder comes before the day ends", alert("evening"), "18:00", "23:55"],
    ["the day ends at 04:00 at the latest", dayEnd, "00:00", "04:00"],
  ])("%s", (_, field, first, last) => {
    expect(dayPeriodsRules.rangeOf({ settings: defaultSettings, field })).toEqual({ first, last });
  });

  it("with the day ending at 03:00, the evening reminder can be at 02:55, the morning starts at 03:00 at the earliest and the evening still starts before midnight", () => {
    expect(dayPeriodsRules.rangeOf({ settings: lateNights, field: alert("evening") })).toEqual({ first: "18:00", last: "02:55" });
    expect(dayPeriodsRules.rangeOf({ settings: lateNights, field: start("morning") })).toEqual({ first: "03:00", last: "11:55" });
    expect(dayPeriodsRules.rangeOf({ settings: lateNights, field: start("evening") })).toEqual({ first: "12:05", last: "23:55" });
  });

  it("with the morning at 02:00, the day cannot end after it", () => {
    const settings = { ...defaultSettings, periodStarts: { ...defaultSettings.periodStarts, morning: "02:00" } };

    expect(dayPeriodsRules.rangeOf({ settings, field: dayEnd })).toEqual({ first: "00:00", last: "02:00" });
  });
});

describe("dayPeriodsRules.timeOf", () => {
  it.each([
    [dayEnd, "03:00"],
    [start("evening"), "18:00"],
    [alert("evening"), "19:00"],
  ])("%j is %s", (field, time) => {
    expect(dayPeriodsRules.timeOf({ settings: lateNights, field })).toBe(time);
  });
});

describe("dayPeriodsRules.isInRange", () => {
  it.each([
    [start("afternoon"), "06:00", false],
    [start("afternoon"), "06:05", true],
    [start("afternoon"), "17:55", true],
    [start("afternoon"), "18:00", false],
    [alert("morning"), "05:55", false],
    [alert("evening"), "01:00", false],
    [dayEnd, "04:00", true],
    [dayEnd, "04:05", false],
  ])("%j at %s: %s", (field, time, expected) => {
    expect(dayPeriodsRules.isInRange({ settings: defaultSettings, field, time })).toBe(expected);
  });

  it("with the day ending at 03:00, the evening reminder can be at 01:00 but not at 03:00", () => {
    expect(dayPeriodsRules.isInRange({ settings: lateNights, field: alert("evening"), time: "01:00" })).toBe(true);
    expect(dayPeriodsRules.isInRange({ settings: lateNights, field: alert("evening"), time: "03:00" })).toBe(false);
  });
});

describe("dayPeriodsRules.isInRange, the morning starts at 03:00, when the day ends", () => {
  it("accepts the morning reminder at 03:00", () => {
    const settings = { ...lateNights, periodStarts: { ...lateNights.periodStarts, morning: "03:00" } };

    expect(dayPeriodsRules.isInRange({ settings, field: alert("morning"), time: "03:00" })).toBe(true);
  });
});

describe("dayPeriodsRules.change, on Monday Jan 4 at 10:00", () => {
  it("moves the start of the evening to 19:00 and keeps the old periods until Sunday Jan 3", () => {
    const { settings, movedAlerts, reopenedDay } = change(start("evening"), "19:00");

    expect(settings).toEqual({
      ...defaultSettings,
      periodStarts: { morning: "06:00", afternoon: "12:00", evening: "19:00" },
      pastDayClocks: [{ until: "2027-01-03", dayEnd: "00:00", periodStarts: defaultSettings.periodStarts }],
    });
    expect(movedAlerts).toEqual([]);
    expect(reopenedDay).toBeNull();
  });

  it("moves the evening reminder to 21:00 when the evening starts at 20:00", () => {
    const { settings, movedAlerts } = change(start("evening"), "20:00");

    expect(settings.periodAlerts).toEqual({ morning: "08:00", afternoon: "14:00", evening: "21:00" });
    expect(movedAlerts).toEqual(["evening"]);
  });

  it("moves the reminder to 23:55, the last time of an evening that starts at 22:55", () => {
    expect(change(start("evening"), "22:55").settings.periodAlerts.evening).toBe("23:55");
  });

  it("puts the reminder at the start when there is no hour left: an evening from 23:30 to midnight", () => {
    expect(change(start("evening"), "23:30").settings.periodAlerts.evening).toBe("23:30");
  });

  it("moves the reminder of the period before when that period gets shorter: the afternoon at 07:00", () => {
    const { settings, movedAlerts } = change(start("afternoon"), "07:00");

    expect(settings.periodAlerts).toEqual({ morning: "06:00", afternoon: "14:00", evening: "19:00" });
    expect(movedAlerts).toEqual(["morning"]);
  });

  it("moves a 01:00 reminder when the day goes back to ending at midnight", () => {
    const settings = { ...lateNights, periodAlerts: { ...defaultSettings.periodAlerts, evening: "01:00" } };

    expect(change(dayEnd, "00:00", settings)).toMatchObject({ movedAlerts: ["evening"], settings: { periodAlerts: { evening: "19:00" } } });
  });

  it("changes only the reminder, with no old periods to keep", () => {
    expect(change(alert("morning"), "07:00").settings).toEqual({
      ...defaultSettings,
      periodAlerts: { ...defaultSettings.periodAlerts, morning: "07:00" },
    });
  });

  it("refuses a time out of the range", () => {
    expect(dayPeriodsRules.change({ settings: defaultSettings, field: start("evening"), time: "12:00", now: monday })).toEqual({
      ok: false,
      reason: "outOfRange",
    });
  });

  it("two changes on the same day keep only the periods that Sunday had", () => {
    const first = change(start("evening"), "19:00").settings;
    const second = change(start("evening"), "20:00", first).settings;

    expect(second.pastDayClocks).toEqual([{ until: "2027-01-03", dayEnd: "00:00", periodStarts: defaultSettings.periodStarts }]);
  });

  it("a change a week later keeps the periods of both times", () => {
    const first = change(start("evening"), "19:00").settings;
    const second = change(start("evening"), "20:00", first, clock("2027-01-11", "10:00")).settings;

    expect(second.pastDayClocks.map(({ until, periodStarts }) => [until, periodStarts.evening])).toEqual([
      ["2027-01-03", "18:00"],
      ["2027-01-10", "19:00"],
    ]);
  });
});

describe("dayPeriodsRules.change of the day end, on Tuesday Jan 5 at 00:20", () => {
  const night = clock("2027-01-05", "00:20");

  it("from 00:00 to 03:00: it is still Monday, so Monday opens again and only the days until Sunday keep the old end", () => {
    const { settings, reopenedDay, yesterday } = change(dayEnd, "03:00", defaultSettings, night);

    expect(reopenedDay).toBe("2027-01-04");
    expect(yesterday).toBe("2027-01-03");
    expect(settings.pastDayClocks.map(({ until, dayEnd: end }) => [until, end])).toEqual([["2027-01-03", "00:00"]]);
  });

  it("from 03:00 to 00:00: Monday is over, and it keeps the 03:00 end", () => {
    const { settings, reopenedDay, yesterday } = change(dayEnd, "00:00", lateNights, night);

    expect(reopenedDay).toBeNull();
    expect(yesterday).toBe("2027-01-04");
    expect(settings.pastDayClocks.map(({ until, dayEnd: end }) => [until, end])).toEqual([["2027-01-04", "03:00"]]);
  });

  it("changing the end at 10:00 does not open Sunday again", () => {
    expect(change(dayEnd, "03:00").reopenedDay).toBeNull();
  });
});
