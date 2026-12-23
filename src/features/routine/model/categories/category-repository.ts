import { asc, count, eq, max } from "drizzle-orm";

import { db, type DbTransaction } from "@/shared/db/db-client";

import { categories, type CategoryRow } from "./category-schema";

type FindByIdParams = {
  id: string;
};

type InsertManyInTransactionParams = {
  rows: CategoryRow[];
  tx: DbTransaction;
};

type RemoveAllParams = {
  tx: DbTransaction;
};

type RemoveParams = {
  id: string;
  tx: DbTransaction;
};

const findAll = () => db.select().from(categories).orderBy(asc(categories.sortOrder));

const findById = ({ id }: FindByIdParams) => db.select().from(categories).where(eq(categories.id, id)).get();

const countAll = async () => {
  const [result] = await db.select({ total: count() }).from(categories);
  return result.total;
};

const findLastSortOrder = async () => {
  const [result] = await db.select({ last: max(categories.sortOrder) }).from(categories);
  return result.last;
};

const insert = (row: CategoryRow) => db.insert(categories).values(row);

const update = (row: CategoryRow) => db.update(categories).set(row).where(eq(categories.id, row.id));

const insertMany = (rows: CategoryRow[]) => db.insert(categories).values(rows).onConflictDoNothing();

const insertManyInTransaction = ({ rows, tx }: InsertManyInTransactionParams) => {
  if (rows.length === 0) return;

  tx.insert(categories).values(rows).run();
};

const removeAll = ({ tx }: RemoveAllParams) => tx.delete(categories).run();

const remove = ({ id, tx }: RemoveParams) => tx.delete(categories).where(eq(categories.id, id)).run();

export const categoryRepository = {
  findAll,
  findById,
  countAll,
  findLastSortOrder,
  insert,
  update,
  insertMany,
  insertManyInTransaction,
  remove,
  removeAll,
};
