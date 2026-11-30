import { parseClockTime, toLocalDate, type CalendarDate, type ClockTime } from "@/shared/utils/date-time";

import { scheduleRules } from "./schedule-rules";

/** A moment on the device clock, written as you would read it. */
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

describe("scheduleRules.toAppDay, with the day ending at 00:00", () => {
  it("00:00 on Nov 27 belongs to Nov 27, like a normal calendar", () => {
    expect(scheduleRules.toAppDay({ moment: clock("2026-11-27", "00:00"), dayEnd: "00:00" })).toBe("2026-11-27");
  });
});
