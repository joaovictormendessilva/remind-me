import { addMonths, anyDateOnWeekday, clockTimeBefore, isOffsetOutdated, isSameYearMonth, monthWeeks, wallClockOf, weekdaysStartingOn } from "./date-time";

const momentWithOffset = (iso: string, offsetMinutes: number) => Object.assign(new Date(iso), { getTimezoneOffset: () => offsetMinutes });

describe("isOffsetOutdated, the phone moves from São Paulo to Manaus on Friday Dec 18 at 20:00", () => {
  it("is not outdated while the clock and the phone are both in São Paulo", () => {
    expect(isOffsetOutdated({ moment: momentWithOffset("2026-12-18T23:00:00Z", 180), timeZone: "America/Sao_Paulo" })).toBe(false);
  });

  it("is outdated when the phone is in Manaus and the clock still uses São Paulo", () => {
    expect(isOffsetOutdated({ moment: momentWithOffset("2026-12-18T23:00:00Z", 180), timeZone: "America/Manaus" })).toBe(true);
  });

  it("is not outdated after the app reloads with the Manaus clock", () => {
    expect(isOffsetOutdated({ moment: momentWithOffset("2026-12-18T23:00:00Z", 240), timeZone: "America/Manaus" })).toBe(false);
  });

  it("is not outdated at 23:59:45, when the seconds are close to the next minute", () => {
    expect(isOffsetOutdated({ moment: momentWithOffset("2026-12-19T03:59:45Z", 240), timeZone: "America/Manaus" })).toBe(false);
  });

  it("is not outdated at midnight in Manaus", () => {
    expect(isOffsetOutdated({ moment: momentWithOffset("2026-12-19T04:00:00Z", 240), timeZone: "America/Manaus" })).toBe(false);
  });

  it("is not outdated in a time zone with half hours, India at +05:30", () => {
    expect(isOffsetOutdated({ moment: momentWithOffset("2026-12-18T23:00:00Z", -330), timeZone: "Asia/Kolkata" })).toBe(false);
  });

  it("is not outdated when the new time zone has the same offset, Buenos Aires", () => {
    expect(isOffsetOutdated({ moment: momentWithOffset("2026-12-18T23:00:00Z", 180), timeZone: "America/Argentina/Buenos_Aires" })).toBe(false);
  });
});

describe("wallClockOf, the clock on the wall at 03:30 UTC on Saturday Dec 19", () => {
  const moment = new Date("2026-12-19T03:30:45Z");

  it("reads Friday 23:30 in Manaus", () => {
    expect(wallClockOf({ moment, timeZone: "America/Manaus" })).toEqual({ date: "2026-12-18", time: "23:30" });
  });

  it("reads Saturday 00:30 in São Paulo", () => {
    expect(wallClockOf({ moment, timeZone: "America/Sao_Paulo" })).toEqual({ date: "2026-12-19", time: "00:30" });
  });

  it("reads the phone clock with no time zone", () => {
    const local = new Date(2026, 11, 18, 8, 5);

    expect(wallClockOf({ moment: local, timeZone: null })).toEqual({ date: "2026-12-18", time: "08:05" });
  });
});

describe("clockTimeBefore, the time of an early reminder", () => {
  it("is 09:55 for 5 min before 10:00", () => {
    expect(clockTimeBefore({ time: "10:00", minutes: 5 })).toBe("09:55");
  });

  it("goes back to the day before, 23:40 for 30 min before 00:10", () => {
    expect(clockTimeBefore({ time: "00:10", minutes: 30 })).toBe("23:40");
  });

  it("stays the same for 0 min", () => {
    expect(clockTimeBefore({ time: "08:00", minutes: 0 })).toBe("08:00");
  });
});

describe("monthWeeks, the weeks of a month in the calendar", () => {
  it("starts December 2026 on Tuesday, after two empty days, when the week starts on Sunday", () => {
    const weeks = monthWeeks({ month: { year: 2026, month: 12 }, firstWeekday: 0 });

    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([null, null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]);
    expect(weeks[4]).toEqual(["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null]);
  });

  it("starts December 2026 after one empty day when the week starts on Monday", () => {
    expect(monthWeeks({ month: { year: 2026, month: 12 }, firstWeekday: 1 })[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
  });

  it("fits February 2026 in four weeks, from Sunday Feb 1 to Saturday Feb 28", () => {
    const weeks = monthWeeks({ month: { year: 2026, month: 2 }, firstWeekday: 0 });

    expect(weeks).toHaveLength(4);
    expect(weeks[0][0]).toBe("2026-02-01");
    expect(weeks[3][6]).toBe("2026-02-28");
  });

  it("needs six weeks for May 2026, which starts on Friday", () => {
    const weeks = monthWeeks({ month: { year: 2026, month: 5 }, firstWeekday: 0 });

    expect(weeks).toHaveLength(6);
    expect(weeks[5][0]).toBe("2026-05-31");
  });

  it("adds empty weeks up to six for the date picker", () => {
    const weeks = monthWeeks({ month: { year: 2026, month: 2 }, firstWeekday: 0, minWeeks: 6 });

    expect(weeks).toHaveLength(6);
    expect(weeks[5]).toEqual([null, null, null, null, null, null, null]);
  });
});

describe("addMonths, from December 2026", () => {
  const december = { year: 2026, month: 12 };

  it("goes to January 2027 with the next month", () => {
    expect(addMonths({ month: december, amount: 1 })).toEqual({ year: 2027, month: 1 });
  });

  it("goes back to November 2026 with the previous month", () => {
    expect(addMonths({ month: december, amount: -1 })).toEqual({ year: 2026, month: 11 });
  });

  it("goes back from January 2027 to December 2026", () => {
    expect(addMonths({ month: { year: 2027, month: 1 }, amount: -1 })).toEqual(december);
  });
});

describe("isSameYearMonth, with December 2026", () => {
  const december = { year: 2026, month: 12 };

  it("is the same month only when the month and the year match", () => {
    expect(isSameYearMonth(december, { year: 2026, month: 12 })).toBe(true);
    expect(isSameYearMonth(december, { year: 2025, month: 12 })).toBe(false);
    expect(isSameYearMonth(december, { year: 2026, month: 11 })).toBe(false);
  });
});

describe("the weekdays, with 0 for Sunday", () => {
  it("gives a date on each weekday, to write its name", () => {
    expect(([0, 1, 2, 3, 4, 5, 6] as const).map((weekday) => anyDateOnWeekday(weekday).getDay())).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("starts on Monday and ends on Sunday when the week starts on Monday", () => {
    expect(weekdaysStartingOn(1)).toEqual([1, 2, 3, 4, 5, 6, 0]);
  });
});
