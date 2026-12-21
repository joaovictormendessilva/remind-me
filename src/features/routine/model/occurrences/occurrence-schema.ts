import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex, type AnySQLiteColumn } from "drizzle-orm/sqlite-core";

import { activities } from "../activities/activity-schema";

export const occurrences = sqliteTable(
  "occurrences",
  {
    id: text("id").primaryKey(),
    activityId: text("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    originDay: text("origin_day").notNull(),
    day: text("day").notNull(),
    plannedTime: text("planned_time"),
    plannedPeriod: text("planned_period", { enum: ["morning", "afternoon", "evening"] }),
    plannedToleranceMinutes: integer("planned_tolerance_minutes"),
    time: text("time"),
    period: text("period", { enum: ["morning", "afternoon", "evening"] }),
    status: text("status", { enum: ["pending", "done", "skipped", "not_done", "rescheduled"] }).notNull(),
    confirmedAt: text("confirmed_at"),
    confirmedTz: text("confirmed_tz"),
    recordedAt: text("recorded_at"),
    postponeCount: integer("postpone_count").notNull().default(0),
    rescheduledFromId: text("rescheduled_from_id").references((): AnySQLiteColumn => occurrences.id),
    timeEditedAt: text("time_edited_at"),
    doneEarly: integer("done_early", { mode: "boolean" }).notNull().default(false),
  },
  (table) => [
    index("occurrences_day_index").on(table.day),
    uniqueIndex("occurrences_activity_origin_day_unique")
      .on(table.activityId, table.originDay)
      .where(sql`${table.rescheduledFromId} is null`),
  ],
);

export type OccurrenceRow = typeof occurrences.$inferSelect;
