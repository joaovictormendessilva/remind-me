import { db } from "@/shared/db/db-client";

import { settings } from "./settings-schema";

const findAll = () => db.select().from(settings);

export const settingsRepository = {
  findAll,
};
