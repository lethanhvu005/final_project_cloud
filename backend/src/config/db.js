import "dotenv/config";
import pg from "pg";
import { databaseTarget } from "./connection.js";
const connectionString = process.env.DATABASE_URL?.trim();
export const target = connectionString
  ? databaseTarget(connectionString)
  : null;

// Keep DATE as YYYY-MM-DD; a JavaScript Date would shift it across time zones.
pg.types.setTypeParser(1082, (value) => value);
export const pool = new pg.Pool({
  connectionString,
  ssl:
    target?.neon || process.env.PG_SSL === "true"
      ? { rejectUnauthorized: true }
      : false,
  max: 10,
  connectionTimeoutMillis: 15000,
  idleTimeoutMillis: 30000,
  options: "-c timezone=Asia/Ho_Chi_Minh",
});
pool.on("error", () =>
  console.error("PostgreSQL: background connection interrupted."),
);

export async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
