import { activityAdapter } from "./activity-adapter";
import type { ActivityRow } from "./activity-schema";
import type { Activity } from "./activity-types";

const medicine: Activity = {
  id: "medicine",
  name: "Medicine",
  categoryId: "health",
  timing: { kind: "time", time: "08:00", toleranceMinutes: 15 },
  repeat: { kind: "daily", startOn: "2026-12-01", endOn: "2026-12-31" },
  reminder: { minutesBefore: 5 },
  createdAt: "2026-12-01T10:00:00.000Z",
  endedOn: "2026-12-20",
};

const medicineRow: ActivityRow = {
  id: "medicine",
  name: "Medicine",
  categoryId: "health",
  timingKind: "time",
  time: "08:00",
  toleranceMinutes: 15,
  remindBeforeMinutes: 5,
  period: null,
  repeatKind: "daily",
  date: null,
  weekdays: null,
  startOn: "2026-12-01",
  endOn: "2026-12-31",
  endedOn: "2026-12-20",
  createdAt: "2026-12-01T10:00:00.000Z",
};

const stretching: Activity = {
  ...medicine,
  timing: { kind: "period", period: "morning" },
  repeat: { kind: "weekdays", weekdays: [1, 3], startOn: "2026-12-01", endOn: null },
};

const stretchingRow: ActivityRow = {
  ...medicineRow,
  timingKind: "period",
  time: null,
  toleranceMinutes: null,
  period: "morning",
  repeatKind: "weekdays",
  weekdays: [1, 3],
  endOn: null,
};

const dentist: Activity = { ...medicine, repeat: { kind: "once", date: "2026-12-18" } };

const dentistRow: ActivityRow = { ...medicineRow, repeatKind: "once", date: "2026-12-18", startOn: null, endOn: null };

describe("activityAdapter, the activity and its row in the database", () => {
  it.each([
    ["every day at 08:00, until Dec 31", medicine, medicineRow],
    ["on Mondays and Wednesdays in the morning, with no end", stretching, stretchingRow],
    ["once, on Dec 18", dentist, dentistRow],
  ])("%s: is saved and read back the same", (_, activity, row) => {
    expect(activityAdapter.toActivityRow(activity)).toEqual(row);
    expect(activityAdapter.toActivity(row)).toEqual(activity);
  });

  it("a row at a time with no tolerance is read as 0 min", () => {
    expect(activityAdapter.toActivity({ ...medicineRow, toleranceMinutes: null }).timing).toEqual({ kind: "time", time: "08:00", toleranceMinutes: 0 });
  });
});
