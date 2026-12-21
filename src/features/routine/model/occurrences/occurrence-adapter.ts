import type { ClockTime } from "@/shared/utils/date-time";

import type { OccurrenceRow } from "./occurrence-schema";
import type { Occurrence, SavedOccurrenceStatus } from "./occurrence-types";

import type { AppDay } from "../settings/settings-types";

const toStatus = (status: OccurrenceRow["status"]): SavedOccurrenceStatus => (status === "not_done" ? "notDone" : status);

const toRowStatus = (status: SavedOccurrenceStatus): OccurrenceRow["status"] => (status === "notDone" ? "not_done" : status);

const toOccurrence = (row: OccurrenceRow): Occurrence => ({
  id: row.id,
  activityId: row.activityId,
  originDay: row.originDay as AppDay,
  day: row.day as AppDay,
  plannedTime: row.plannedTime as ClockTime | null,
  plannedPeriod: row.plannedPeriod,
  plannedToleranceMinutes: row.plannedToleranceMinutes,
  time: row.time as ClockTime | null,
  period: row.period,
  status: toStatus(row.status),
  confirmedAt: row.confirmedAt,
  confirmedTz: row.confirmedTz,
  recordedAt: row.recordedAt,
  postponeCount: row.postponeCount,
  rescheduledFromId: row.rescheduledFromId,
  timeEditedAt: row.timeEditedAt,
  doneEarly: row.doneEarly,
});

const toOccurrenceRow = (occurrence: Occurrence): OccurrenceRow => ({
  ...occurrence,
  status: toRowStatus(occurrence.status),
});

export const occurrenceAdapter = {
  toOccurrence,
  toOccurrenceRow,
};
