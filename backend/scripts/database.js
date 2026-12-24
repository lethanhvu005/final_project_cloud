import { readFile } from "node:fs/promises";
import { connectForInit } from "../src/config/connection.js";
import { pool, target } from "../src/config/db.js";
const file = { schema: "schema.sql", seed: "seed.sql" }[process.argv[2]];
if (!file || !target) {
  console.error("Cần DATABASE_URL và lệnh schema hoặc seed.");
  process.exit(1);
}
console.log("Đích kết nối:", target.label);
let client;
try {
  client = await connectForInit(pool);
  await client.query(
    await readFile(new URL(`../../database/${file}`, import.meta.url), "utf8"),
  );
  console.log(`${file}: thành công.`);
} catch (error) {
  console.error("Không thể chạy SQL:", error.code || error.name);
  process.exitCode = 1;
} finally {
  client?.release();
  await pool.end();
}
