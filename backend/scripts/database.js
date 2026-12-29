import { readFile } from "node:fs/promises";
import { connectForInit } from "../src/config/connection.js";
import { pool, target } from "../src/config/db.js";
const file = { schema: "schema.sql", seed: "seed.sql" }[process.argv[2]];
if (!file || !target) {
  console.error("Set DATABASE_URL and specify schema or seed.");
  process.exit(1);
}
console.log("Connection target:", target.label);
let client;
try {
  client = await connectForInit(pool);
  await client.query(
    await readFile(new URL(`../../database/${file}`, import.meta.url), "utf8"),
  );
  console.log(`${file}: completed successfully.`);
} catch (error) {
  console.error("SQL execution failed:", error.code || error.name);
  process.exitCode = 1;
} finally {
  client?.release();
  await pool.end();
}
