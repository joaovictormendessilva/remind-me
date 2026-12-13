import { migrate } from "drizzle-orm/expo-sqlite/migrator";

import { db } from "./db-client";
import migrations from "./migrations/migrations";

export const migrateDatabase = () => migrate(db, migrations);
