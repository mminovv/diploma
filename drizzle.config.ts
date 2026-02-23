import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

const url = process.env.DATABASE_URL || "file:./local.sqlite";
const isPg = url.startsWith("postgres");

export default defineConfig({
  dialect: isPg ? "postgresql" : "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: isPg
    ? { url }
    : {
        url,
      },
});
