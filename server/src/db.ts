import "dotenv/config";
import pg from "pg";

export function createPool() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return null;
  return new pg.Pool({ connectionString: databaseUrl });
}
