
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "./env";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,

  max: env.NODE_ENV === "production" ? 20 : 10,

  idleTimeoutMillis: 30000,

  connectionTimeoutMillis: 5000,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

export const db = drizzle(pool);

export const closeDatabase = async () => {
  await pool.end();
};
