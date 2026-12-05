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
  status: SavedOccurrenceStatus;
  rescheduledFromId: string | null;
};

export type NewOccurrence = Omit<Occurrence, "id">;
