import { eq, gt, inArray, or } from "drizzle-orm";

import { db, type DbTransaction } from "@/shared/db/db-client";

import { occurrences, type OccurrenceRow } from "./occurrence-schema";
import type { AppDay } from "../settings/settings-types";

type FindByDayParams = {
  day: AppDay;
};

type FindAfterParams = {
  day: AppDay;
};

type InsertManyParams = {
  rows: OccurrenceRow[];
  tx: DbTransaction;
};

type MarkNotDoneParams = {
  ids: string[];
  tx: DbTransaction;
};

const findByDay = ({ day }: FindByDayParams) => db.select().from(occurrences).where(eq(occurrences.day, day));

const findAfter = ({ day }: FindAfterParams) =>
  db.select().from(occurrences).where(or(gt(occurrences.day, day), gt(occurrences.originDay, day)));

const insertMany = ({ rows, tx }: InsertManyParams) => {
  if (rows.length === 0) return;

  tx.insert(occurrences).values(rows).run();
};

const markNotDone = ({ ids, tx }: MarkNotDoneParams) => {
  if (ids.length === 0) return;

  tx.update(occurrences).set({ status: "not_done" }).where(inArray(occurrences.id, ids)).run();
};

export const occurrenceRepository = {
  findByDay,
  findAfter,
  insertMany,
  markNotDone,
};
