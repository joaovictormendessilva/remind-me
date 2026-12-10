import { eq } from "drizzle-orm";

import { db, type DbTransaction } from "@/shared/db/db-client";

import { activities, type ActivityRow } from "./activity-schema";

type MoveCategoryParams = {
  fromId: string;
  toId: string | null;
  tx: DbTransaction;
};

const findAll = () => db.select().from(activities);

const insert = (row: ActivityRow) => db.insert(activities).values(row);

const moveCategory = ({ fromId, toId, tx }: MoveCategoryParams) =>
  tx.update(activities).set({ categoryId: toId }).where(eq(activities.categoryId, fromId)).run();

export const activityRepository = {
  findAll,
  insert,
  moveCategory,
};
