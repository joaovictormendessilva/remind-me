import { db, type DbTransaction } from "@/shared/db/db-client";

import { settings, type SettingRow } from "./settings-schema";
import type { AppDay } from "./settings-types";

type SaveFrozenUntilParams = {
  day: AppDay;
  tx: DbTransaction;
};

type RowsInTransactionParams = {
  rows: SettingRow[];
  tx: DbTransaction;
};

type RemoveAllParams = {
  tx: DbTransaction;
};

const findAll = () => db.select().from(settings);

const saveInTransaction = ({ rows, tx }: RowsInTransactionParams) => {
  rows.forEach(({ key, value }) =>
    tx.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } }).run(),
  );
};

const saveFrozenUntil = ({ day, tx }: SaveFrozenUntilParams) => saveInTransaction({ rows: [{ key: "frozenUntil", value: day }], tx });

const save = (row: SettingRow) => db.transaction((tx) => saveInTransaction({ rows: [row], tx }));

const insertMany = ({ rows, tx }: RowsInTransactionParams) => {
  if (rows.length === 0) return;

  tx.insert(settings).values(rows).run();
};

const removeAll = ({ tx }: RemoveAllParams) => tx.delete(settings).run();

export const settingsRepository = {
  findAll,
  saveFrozenUntil,
  saveInTransaction,
  save,
  insertMany,
  removeAll,
};
