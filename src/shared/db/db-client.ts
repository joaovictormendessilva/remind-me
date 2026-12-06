import { drizzle } from "drizzle-orm/expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";

const database = openDatabaseSync("remind-me.db");
database.execSync("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

export const db = drizzle(database);

export type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
