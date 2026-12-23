import { db, type DbTransaction } from "@/shared/db/db-client";

import { settings, type SettingRow } from "./settings-schema";
import type { AppDay, TimeZoneParams } from "./settings-types";

type SaveFrozenUntilParams = {
  day: AppDay;
  tx: DbTransaction;
};

type InsertManyParams = {
  rows: SettingRow[];
  tx: DbTransaction;
};

type RemoveAllParams = {
  tx: DbTransaction;
};

const findAll = () => db.select().from(settings);

const saveFrozenUntil = ({ day, tx }: SaveFrozenUntilParams) => {
  tx.insert(settings).values({ key: "frozenUntil", value: day }).onConflictDoUpdate({ target: settings.key, set: { value: day } }).run();
};

const saveTimeZone = ({ timeZone }: TimeZoneParams) =>
  db.insert(settings).values({ key: "timeZone", value: timeZone }).onConflictDoUpdate({ target: settings.key, set: { value: timeZone } });

const insertMany = ({ rows, tx }: InsertManyParams) => {
  if (rows.length === 0) return;

  tx.insert(settings).values(rows).run();
};

const removeAll = ({ tx }: RemoveAllParams) => tx.delete(settings).run();

export const settingsRepository = {
  findAll,
  saveFrozenUntil,
  saveTimeZone,
  insertMany,
  removeAll,
};
