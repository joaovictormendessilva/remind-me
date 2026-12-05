import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  driver: "expo",
  schema: "./src/features/*/model/*/*-schema.ts",
  out: "./src/shared/db/migrations",
});
