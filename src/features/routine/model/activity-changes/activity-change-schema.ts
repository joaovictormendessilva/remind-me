import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { activities } from "../activities/activity-schema";

export const activityChanges = sqliteTable(
  "activity_changes",
  {
    id: text("id").primaryKey(),
    activityId: text("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    fromDay: text("from_day").notNull(),
    changedAt: text("changed_at").notNull(),
    field: text("field", { enum: ["timing", "days", "date", "start", "end"] }).notNull(),
    oldValue: text("old_value", { mode: "json" }),
    newValue: text("new_value", { mode: "json" }),
  },
  (table) => [index("activity_changes_activity_index").on(table.activityId)],
);

export type ActivityChangeRow = typeof activityChanges.$inferSelect;
