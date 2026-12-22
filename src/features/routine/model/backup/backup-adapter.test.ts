import { backupAdapter } from "./backup-adapter";
import type { BackupData } from "./backup-types";

const data: BackupData = {
  categories: [{ id: "health", name: "Saúde", color: "sage", icon: "pill", sortOrder: 0, createdAt: "2026-12-20T10:00:00.000Z" }],
  activities: [
    {
      id: "water",
      name: "Água \"gelada\"\n🥤",
      categoryId: "health",
      timingKind: "time",
      time: "23:45",
      toleranceMinutes: 15,
      remindBeforeMinutes: 5,
      period: null,
      repeatKind: "weekdays",
      date: null,
      weekdays: [1, 3],
      startOn: "2026-12-20",
      endOn: null,
      endedOn: null,
      createdAt: "2026-12-20T10:00:00.000Z",
    },
  ],
  occurrences: [
    {
      id: "water-20",
      activityId: "water",
      originDay: "2026-12-20",
      day: "2026-12-20",
      plannedTime: "23:45",
      plannedPeriod: null,
      plannedToleranceMinutes: 15,
      time: "23:45",
      period: null,
      status: "done",
      confirmedAt: "2026-12-21T02:50:00.000Z",
      confirmedTz: "America/Sao_Paulo",
      recordedAt: "2026-12-21T02:50:00.000Z",
      postponeCount: 0,
      rescheduledFromId: null,
      timeEditedAt: null,
      doneEarly: false,
    },
  ],
  activityChanges: [
    { id: "change", activityId: "water", fromDay: "2026-12-21", changedAt: "2026-12-21T10:00:00.000Z", field: "days", oldValue: { kind: "daily" }, newValue: null },
  ],
  settings: [{ key: "frozenUntil", value: "2026-12-21" }],
};

const now = new Date("2026-12-22T22:50:00.000Z");

describe("backupAdapter, the file of a copy", () => {
  it("says which app, format and moment it comes from", () => {
    expect(backupAdapter.toBackup({ data, now })).toMatchObject({ app: "diem", version: 1, createdAt: "2026-12-22T22:50:00.000Z" });
  });

  it("keeps every row the same after it is written and read", () => {
    const text = backupAdapter.toBackupText(backupAdapter.toBackup({ data, now }));

    expect(JSON.parse(text).data).toEqual(data);
  });
});
