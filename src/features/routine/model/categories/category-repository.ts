import { asc, count, eq, max } from "drizzle-orm";

import { db } from "@/shared/db/db-client";

import { categories, type CategoryRow } from "./category-schema";

type FindByIdParams = {
  id: string;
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

export const categoryRepository = {
  findAll,
  findById,
  countAll,
  findLastSortOrder,
  insert,
  update,
  insertMany,
};
