import { settingsAdapter } from "./settings-adapter";
import { defaultSettings } from "./settings-constants";
import type { Settings } from "./settings-types";

describe("settingsAdapter", () => {
  it("uses the default of each setting that was never saved", () => {
    expect(settingsAdapter.toSettings([])).toEqual(defaultSettings);
  });

  it("gives back every setting it turned into rows", () => {
    const settings: Settings = {
      dayEnd: "03:00",
      periodStarts: { morning: "05:00", afternoon: "13:00", evening: "19:00" },
      periodAlerts: { morning: "07:00", afternoon: "15:00", evening: "20:00" },
      pastDayClocks: [{ until: "2027-01-03", dayEnd: "00:00", periodStarts: defaultSettings.periodStarts }],
      firstWeekday: 1,
      language: "en",
      theme: "dark",
    };

    expect(settingsAdapter.toSettings(settingsAdapter.toSettingRows(settings))).toEqual(settings);
  });

  it("keeps Sunday, saved as 0, as a chosen day", () => {
    expect(settingsAdapter.toSettings([{ key: "firstWeekday", value: 0 }]).firstWeekday).toBe(0);
  });
});
