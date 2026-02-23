import { createClient as createLibsql } from "@libsql/client";
import { drizzle as drizzleLibsql } from "drizzle-orm/libsql";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { schema, dialect } from "./schema";

const rawUrl = process.env.DATABASE_URL || "file:./local.sqlite";
const authToken = process.env.DATABASE_AUTH_TOKEN;

// Switch Supabase pooler from session mode (5432) to transaction mode (6543)
// Transaction mode supports more concurrent connections and works with serverless
const url = rawUrl.replace(
  /pooler\.supabase\.com:5432/,
  "pooler.supabase.com:6543",
);

export const db =
  dialect === "pg"
    ? drizzlePg(
        postgres(url, {
          ssl: "require",
          // Required for PgBouncer transaction mode — disables prepared statements
          prepare: false,
        }),
        {
          schema: schema as any,
        },
      )
    : drizzleLibsql(
        createLibsql(authToken ? { url, authToken } : { url }),
        {
          schema: schema as any,
        },
      );
