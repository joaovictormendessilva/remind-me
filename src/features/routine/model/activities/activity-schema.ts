import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { categories } from "../categories/category-schema";

export const activities = sqliteTable("activities", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
  timingKind: text("timing_kind", { enum: ["time", "period"] }).notNull(),
  time: text("time"),
  toleranceMinutes: integer("tolerance_minutes"),
  remindBeforeMinutes: integer("remind_before_minutes").notNull().default(0),
  period: text("period", { enum: ["morning", "afternoon", "evening"] }),
  repeatKind: text("repeat_kind", { enum: ["once", "daily", "weekdays"] }).notNull(),
  date: text("date"),
  weekdays: text("weekdays", { mode: "json" }).$type<number[]>(),
  startOn: text("start_on"),
  endOn: text("end_on"),
  endedOn: text("ended_on"),
  createdAt: text("created_at").notNull(),
});

export type ActivityRow = typeof activities.$inferSelect;
