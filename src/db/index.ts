import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// prepare:false → works behind Neon's pgbouncer pooler.
// Reuse one client across hot reloads in dev.
const g = globalThis as unknown as { sql?: ReturnType<typeof postgres> };
const sql = (g.sql ??= postgres(process.env.DATABASE_URL!, { prepare: false, max: 5 }));

export const db = drizzle(sql, { schema });
export * from "./schema";
