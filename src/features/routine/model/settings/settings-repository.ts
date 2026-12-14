import { db, type DbTransaction } from "@/shared/db/db-client";

import { settings } from "./settings-schema";
import type { AppDay, TimeZoneParams } from "./settings-types";

type SaveFrozenUntilParams = {
  day: AppDay;
  tx: DbTransaction;
};

const findAll = () => db.select().from(settings);

const saveFrozenUntil = ({ day, tx }: SaveFrozenUntilParams) => {
  tx.insert(settings).values({ key: "frozenUntil", value: day }).onConflictDoUpdate({ target: settings.key, set: { value: day } }).run();
};

const saveTimeZone = ({ timeZone }: TimeZoneParams) =>
  db.insert(settings).values({ key: "timeZone", value: timeZone }).onConflictDoUpdate({ target: settings.key, set: { value: timeZone } });

export const settingsRepository = {
  findAll,
  saveFrozenUntil,
  saveTimeZone,
};
