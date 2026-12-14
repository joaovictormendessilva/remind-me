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
