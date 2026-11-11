import "dotenv/config";
import pg from "pg";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
if (!process.env.DATABASE_URL) {
  console.error("Cần DATABASE_URL để tạo database kiểm thử riêng.");
  process.exit(1);
}
const name = `library_test_${randomBytes(6).toString("hex")}`;
const admin = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PG_SSL === "true" ? { rejectUnauthorized: true } : false,
});
let created = false;
try {
  await admin.connect();
  await admin.query(`CREATE DATABASE "${name}"`);
  created = true;
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = `/${name}`;
  const child = spawn(
    process.execPath,
    ["--test", "test/integration.test.js", "test/csv.test.js"],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        DATABASE_URL: url.toString(),
        LIBRARY_TEST_DATABASE: "1",
      },
    },
  );
  process.exitCode = await new Promise((resolve) => {
    child.on("exit", (code) => resolve(code ?? 1));
    child.on("error", () => resolve(1));
  });
} catch (error) {
  console.error(
    "Không thể chạy test trên database riêng:",
    error.code || error.name,
  );
  process.exitCode = 1;
} finally {
  if (created) await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);
  await admin.end();
}
