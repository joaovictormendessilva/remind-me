import { db, type DbTransaction } from "@/shared/db/db-client";

import { settings } from "./settings-schema";
import type { AppDay } from "./settings-types";

type SaveFrozenUntilParams = {
  day: AppDay;
  tx: DbTransaction;
};

const findAll = () => db.select().from(settings);

const saveFrozenUntil = ({ day, tx }: SaveFrozenUntilParams) => {
  tx.insert(settings).values({ key: "frozenUntil", value: day }).onConflictDoUpdate({ target: settings.key, set: { value: day } }).run();
};

export const settingsRepository = {
  findAll,
  saveFrozenUntil,
};
