import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
function run(command, args, cwd = root) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status || 1);
}
mkdirSync(".local", { recursive: true });
if (!existsSync(".local/postgres.env"))
  writeFileSync(
    ".local/postgres.env",
    `POSTGRES_PASSWORD=${randomBytes(32).toString("hex")}\n`,
    { mode: 0o600 },
  );
const password = readFileSync(".local/postgres.env", "utf8")
  .trim()
  .split("=")[1];
if (!existsSync("backend/.env"))
  writeFileSync(
    "backend/.env",
    `PORT=4000\nDATABASE_URL=postgresql://library_app:${password}@localhost:55432/library_management\nPG_SSL=false\nCORS_ORIGINS=http://localhost:5173\nNODE_ENV=development\n`,
    { mode: 0o600 },
  );
if (!existsSync("frontend/.env"))
  writeFileSync("frontend/.env", "VITE_API_URL=http://localhost:4000/api\n");
run("docker", [
  "compose",
  "--env-file",
  ".local/postgres.env",
  "-p",
  "library-management",
  "up",
  "-d",
  "--wait",
]);
run(process.execPath, ["scripts/database.js", "schema"], `${root}/backend`);
run(process.execPath, ["scripts/database.js", "seed"], `${root}/backend`);
console.log(
  "PostgreSQL is ready. Run npm run dev:backend and npm run dev:frontend in separate terminals.",
);
