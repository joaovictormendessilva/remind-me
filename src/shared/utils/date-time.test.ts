import { isOffsetOutdated } from "./date-time";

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
