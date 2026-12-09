import { asc, count, max } from "drizzle-orm";

import { db } from "@/shared/db/db-client";

import { categories, type CategoryRow } from "./category-schema";

const findAll = () => db.select().from(categories).orderBy(asc(categories.sortOrder));

const countAll = async () => {
  const [result] = await db.select({ total: count() }).from(categories);
  return result.total;
};

const findLastSortOrder = async () => {
  const [result] = await db.select({ last: max(categories.sortOrder) }).from(categories);
  return result.last;
};

const insert = (row: CategoryRow) => db.insert(categories).values(row);

const insertMany = (rows: CategoryRow[]) => db.insert(categories).values(rows).onConflictDoNothing();

export const categoryRepository = {
  findAll,
  countAll,
  findLastSortOrder,
  insert,
  insertMany,
};
