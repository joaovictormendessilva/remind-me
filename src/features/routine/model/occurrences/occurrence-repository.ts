import { and, between, eq, gt, inArray, or, sql } from "drizzle-orm";

import { db, type DbTransaction } from "@/shared/db/db-client";

import { occurrences, type OccurrenceRow } from "./occurrence-schema";

import type { AppDay } from "../settings/settings-types";

type FindByIdParams = {
  id: string;
};

type FindByDayParams = {
  day: AppDay;
};

type FindShownOnDayParams = {
  day: AppDay;
};

type FindShownBetweenParams = {
  first: AppDay;
  last: AppDay;
};

type FindDoneEarlyAfterParams = {
  day: AppDay;
};

type RowInTransactionParams = {
  row: OccurrenceRow;
  tx: DbTransaction;
};

type RemoveInTransactionParams = {
  id: string;
  tx: DbTransaction;
};

type FindByActivityParams = {
  activityId: string;
};

type RemoveByActivityParams = {
  activityId: string;
  tx: DbTransaction;
};

type FindAfterParams = {
  day: AppDay;
};

type InsertManyParams = {
  rows: OccurrenceRow[];
  tx: DbTransaction;
};

type TransactionParams = {
  tx: DbTransaction;
};

type MarkNotDoneParams = {
  ids: string[];
  tx: DbTransaction;
};

type ReopenDayParams = {
  day: AppDay;
  tx: DbTransaction;
};

const rowsPerInsert = 500;

const findAll = () => db.select().from(occurrences);

const findById = ({ id }: FindByIdParams) => db.select().from(occurrences).where(eq(occurrences.id, id)).get();

const findByDay = ({ day }: FindByDayParams) => db.select().from(occurrences).where(eq(occurrences.day, day));

const findShownOnDay = ({ day }: FindShownOnDayParams) =>
  db.select().from(occurrences).where(or(eq(occurrences.day, day), eq(occurrences.originDay, day)));

const findShownBetween = ({ first, last }: FindShownBetweenParams) =>
  db
    .select()
    .from(occurrences)
    .where(or(between(occurrences.day, first, last), between(occurrences.originDay, first, last)));

const findDoneEarlyAfter = ({ day }: FindDoneEarlyAfterParams) =>
  db
    .select()
    .from(occurrences)
    .where(and(eq(occurrences.doneEarly, true), gt(occurrences.day, day)));

const findByActivity = ({ activityId }: FindByActivityParams) =>
  db.select().from(occurrences).where(eq(occurrences.activityId, activityId));

const insert = (row: OccurrenceRow) => db.insert(occurrences).values(row);

const update = (row: OccurrenceRow) => db.update(occurrences).set(row).where(eq(occurrences.id, row.id));

const findAfter = ({ day }: FindAfterParams) =>
  db.select().from(occurrences).where(or(gt(occurrences.day, day), gt(occurrences.originDay, day)));

const insertMany = ({ rows, tx }: InsertManyParams) => {
  for (let start = 0; start < rows.length; start += rowsPerInsert) {
    tx.insert(occurrences).values(rows.slice(start, start + rowsPerInsert)).run();
  }
};

const insertInTransaction = ({ row, tx }: RowInTransactionParams) => tx.insert(occurrences).values(row).run();

const updateInTransaction = ({ row, tx }: RowInTransactionParams) =>
  tx.update(occurrences).set(row).where(eq(occurrences.id, row.id)).run();

const removeInTransaction = ({ id, tx }: RemoveInTransactionParams) => tx.delete(occurrences).where(eq(occurrences.id, id)).run();

const removeByActivity = ({ activityId, tx }: RemoveByActivityParams) =>
  tx.delete(occurrences).where(eq(occurrences.activityId, activityId)).run();

const removeAll = ({ tx }: TransactionParams) => tx.delete(occurrences).run();

const waitForLinks = ({ tx }: TransactionParams) => tx.run(sql`PRAGMA defer_foreign_keys = ON`);

const markNotDone = ({ ids, tx }: MarkNotDoneParams) => {
  if (ids.length === 0) return;

  tx.update(occurrences).set({ status: "not_done" }).where(inArray(occurrences.id, ids)).run();
};

const reopenDay = ({ day, tx }: ReopenDayParams) =>
  tx
    .update(occurrences)
    .set({ status: "pending" })
    .where(and(eq(occurrences.day, day), eq(occurrences.status, "not_done")))
    .run();

export const occurrenceRepository = {
  findAll,
  findById,
  findByDay,
  findShownOnDay,
  findShownBetween,
  findDoneEarlyAfter,
  findAfter,
  findByActivity,
  insert,
  update,
  insertMany,
  insertInTransaction,
  updateInTransaction,
  removeInTransaction,
  removeByActivity,
  removeAll,
  waitForLinks,
  markNotDone,
  reopenDay,
};
