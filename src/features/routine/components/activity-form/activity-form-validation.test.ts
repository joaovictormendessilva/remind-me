import type { ActivityFormValues } from "./activity-form-types";
import { activityFormSchema } from "./activity-form-validation";
import { emptyValues } from "./activity-form-values";

const meeting: ActivityFormValues = {
  ...emptyValues,
  name: "Meeting",
  categoryId: "work",
  timingKind: "time",
  time: "10:00",
  remindBeforeMinutes: 5,
  repeatKind: "once",
  date: "2026-12-22",
};

describe("activityFormSchema, the reminder of a meeting on Dec 22", () => {
  it("keeps the early reminder of a meeting at 10:00", () => {
    expect(activityFormSchema.parse(meeting).reminder).toEqual({ minutesBefore: 5 });
  });

  it("drops it when the meeting moves to the morning period, which has its own reminder", () => {
    const morning = { ...meeting, timingKind: "period" as const, time: null, period: "morning" as const };

    expect(activityFormSchema.parse(morning).reminder).toEqual({ minutesBefore: 0 });
  });
});
