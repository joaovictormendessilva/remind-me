import { eq } from "drizzle-orm";

import { db, type DbTransaction } from "@/shared/db/db-client";

import { activities, type ActivityRow } from "./activity-schema";

type FindByIdParams = {
  id: string;
};

type MoveCategoryParams = {
  fromId: string;
  toId: string | null;
  tx: DbTransaction;
};

type UpdateInTransactionParams = {
  row: ActivityRow;
  tx: DbTransaction;
};

type RemoveParams = {
  id: string;
  tx: DbTransaction;
};

const findAll = () => db.select().from(activities);

const findById = ({ id }: FindByIdParams) => db.select().from(activities).where(eq(activities.id, id)).get();

const insert = (row: ActivityRow) => db.insert(activities).values(row);

const update = (row: ActivityRow) => db.update(activities).set(row).where(eq(activities.id, row.id));

const updateInTransaction = ({ row, tx }: UpdateInTransactionParams) =>
  tx.update(activities).set(row).where(eq(activities.id, row.id)).run();

const moveCategory = ({ fromId, toId, tx }: MoveCategoryParams) =>
  tx.update(activities).set({ categoryId: toId }).where(eq(activities.categoryId, fromId)).run();

const remove = ({ id, tx }: RemoveParams) => tx.delete(activities).where(eq(activities.id, id)).run();

export const activityRepository = {
  findAll,
  findById,
  insert,
  update,
  updateInTransaction,
  moveCategory,
  remove,
};
