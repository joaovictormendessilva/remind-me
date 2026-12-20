import type { ActivityChangeRow } from "./activity-change-schema";
import type { ActivityChange, FactChange } from "./activity-change-types";

import type { AppDay } from "../settings/settings-types";

const toActivityChange = (row: ActivityChangeRow): ActivityChange => ({
  id: row.id,
  activityId: row.activityId,
  fromDay: row.fromDay as AppDay,
  changedAt: row.changedAt,
  ...({ field: row.field, from: row.oldValue, to: row.newValue } as FactChange),
});

const toActivityChangeRow = (change: ActivityChange): ActivityChangeRow => ({
  id: change.id,
  activityId: change.activityId,
  fromDay: change.fromDay,
  changedAt: change.changedAt,
  field: change.field,
  oldValue: change.from,
  newValue: change.to,
});

export const activityChangeAdapter = {
  toActivityChange,
  toActivityChangeRow,
};
