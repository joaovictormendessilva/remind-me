import { db } from "@/shared/db/db-client";

import { activities, type ActivityRow } from "./activity-schema";

const findAll = () => db.select().from(activities);

const insert = (row: ActivityRow) => db.insert(activities).values(row);

export const activityRepository = {
  findAll,
  insert,
};
