import type { ClockTime } from "@/shared/utils/date-time";

import type { AppDay, Period } from "../settings/settings-types";

export type SavedOccurrenceStatus = "pending" | "done" | "skipped" | "notDone" | "rescheduled";

export type Occurrence = {
  id: string;
  activityId: string;
  originDay: AppDay;
  day: AppDay;
  plannedTime: ClockTime | null;
  plannedPeriod: Period | null;
  plannedToleranceMinutes: number | null;
  time: ClockTime | null;
  period: Period | null;
  status: SavedOccurrenceStatus;
  confirmedAt: string | null;
  confirmedTz: string | null;
  recordedAt: string | null;
  postponeCount: number;
  rescheduledFromId: string | null;
  timeEditedAt: string | null;
  doneEarly: boolean;
};

export type NewOccurrence = Omit<Occurrence, "id">;

export type PostponeFields = Pick<Occurrence, "time" | "period" | "postponeCount">;
export type EditFields = Pick<Occurrence, "time" | "period" | "timeEditedAt">;
