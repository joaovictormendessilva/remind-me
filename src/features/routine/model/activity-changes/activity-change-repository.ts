import { eq } from "drizzle-orm";

import { db, type DbTransaction } from "@/shared/db/db-client";

import { activityChanges, type ActivityChangeRow } from "./activity-change-schema";

type FindByActivityParams = {
  activityId: string;
};

type InsertManyParams = {
  rows: ActivityChangeRow[];
  tx: DbTransaction;
};

const findAll = () => db.select().from(activityChanges);

const findByActivity = ({ activityId }: FindByActivityParams) =>
  db.select().from(activityChanges).where(eq(activityChanges.activityId, activityId));

const insertMany = ({ rows, tx }: InsertManyParams) => {
  if (rows.length === 0) return;

  tx.insert(activityChanges).values(rows).run();
};

export const activityChangeRepository = {
  findAll,
  findByActivity,
  insertMany,
};
