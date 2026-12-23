import { defaultSettings } from "./settings-constants";
import { settingsRules } from "./settings-rules";

describe("settingsRules.showsTimeZoneNotice, Ana lives in São Paulo and travels to Manaus on Friday Dec 18", () => {
  it("does not show on the first start, before any time zone is saved", () => {
    expect(settingsRules.showsTimeZoneNotice({ saved: null, current: "America/Sao_Paulo" })).toBe(false);
  });

  it("does not show while she is in São Paulo", () => {
    expect(settingsRules.showsTimeZoneNotice({ saved: "America/Sao_Paulo", current: "America/Sao_Paulo" })).toBe(false);
  });

  it("shows when she arrives in Manaus", () => {
    expect(settingsRules.showsTimeZoneNotice({ saved: "America/Sao_Paulo", current: "America/Manaus" })).toBe(true);
  });

  it("does not show after she closes it in Manaus", () => {
    expect(settingsRules.showsTimeZoneNotice({ saved: "America/Manaus", current: "America/Manaus" })).toBe(false);
  });

  it("shows again when she goes back to São Paulo", () => {
    expect(settingsRules.showsTimeZoneNotice({ saved: "America/Manaus", current: "America/Sao_Paulo" })).toBe(true);
  });
});

describe("settingsRules.firstWeekdayOf, Ana's phone starts the week on Sunday", () => {
  it("follows the phone while she has not chosen a day", () => {
    expect(settingsRules.firstWeekdayOf({ firstWeekday: "auto", deviceFirstWeekday: 0 })).toBe(0);
    expect(settingsRules.firstWeekdayOf({ firstWeekday: "auto", deviceFirstWeekday: 6 })).toBe(6);
  });

  it("starts on Monday after she chooses Monday", () => {
    expect(settingsRules.firstWeekdayOf({ firstWeekday: 1, deviceFirstWeekday: 0 })).toBe(1);
  });

  it("keeps Sunday when she chose Sunday and the phone changes to Monday", () => {
    expect(settingsRules.firstWeekdayOf({ firstWeekday: 0, deviceFirstWeekday: 1 })).toBe(0);
  });
});

describe("settingsRules.languageOf, Ana's phone is in Portuguese", () => {
  it("follows the phone while she has not chosen a language", () => {
    expect(settingsRules.languageOf({ language: "auto", deviceLanguage: "pt-BR" })).toBe("pt-BR");
    expect(settingsRules.languageOf({ language: "auto", deviceLanguage: "en" })).toBe("en");
  });

  it("uses English after she chooses English", () => {
    expect(settingsRules.languageOf({ language: "en", deviceLanguage: "pt-BR" })).toBe("en");
  });

  it("keeps Portuguese when she chose Portuguese and the phone changes to English", () => {
    expect(settingsRules.languageOf({ language: "pt-BR", deviceLanguage: "en" })).toBe("pt-BR");
  });
});

describe("settingsRules.clockOn, the evening moved to 19:00 on Monday Jan 4 and to 20:00 on Monday Jan 11", () => {
  const starts = (evening: string) => ({ ...defaultSettings.periodStarts, evening });
  const settings = {
    dayEnd: "03:00",
    periodStarts: starts("20:00"),
    pastDayClocks: [
      { until: "2027-01-03", dayEnd: "00:00", periodStarts: starts("18:00") },
      { until: "2027-01-10", dayEnd: "00:00", periodStarts: starts("19:00") },
    ],
  };
  const eveningOn = (day: string) => settingsRules.clockOn({ ...settings, day }).periodStarts.evening;

  it("uses 18:00 until Sunday Jan 3, 19:00 until Sunday Jan 10 and 20:00 after it", () => {
    expect(["2026-12-22", "2027-01-03", "2027-01-04", "2027-01-10", "2027-01-11"].map(eveningOn)).toEqual([
      "18:00",
      "18:00",
      "19:00",
      "19:00",
      "20:00",
    ]);
  });

  it("gives the day end of the same day", () => {
    expect(settingsRules.clockOn({ ...settings, day: "2027-01-10" })).toEqual({ dayEnd: "00:00", periodStarts: starts("19:00") });
    expect(settingsRules.clockOn({ ...settings, day: "2027-01-11" })).toEqual({ dayEnd: "03:00", periodStarts: starts("20:00") });
  });
});
