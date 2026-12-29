import { setTimeout as wait } from "node:timers/promises";

export function databaseTarget(raw) {
  let url;
  try {
    url = new URL(raw.trim());
    if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname)
      throw new Error();
  } catch {
    throw new Error(
      "Invalid DATABASE_URL. Check the PostgreSQL URL in the environment settings.",
    );
  }
  const host = url.hostname.toLowerCase();
  const neon = host.endsWith(".neon.tech");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(host);
  const type = neon
    ? "Neon"
    : local
      ? "localhost"
      : host.startsWith("dpg-")
        ? "Render Postgres"
        : "Other PostgreSQL";
  return { neon, label: type + " / port " + (url.port || "5432") };
}

// Retry connection establishment only. Never replay a SQL transaction.
export async function connectForInit(pool, sleep = wait, log = console.warn) {
  const transient = new Set([
    "ECONNREFUSED",
    "ECONNRESET",
    "ETIMEDOUT",
    "EAI_AGAIN",
    "57P03",
  ]);
  for (let attempt = 1; ; attempt++) {
    try {
      return await pool.connect();
    } catch (error) {
      if (!transient.has(error.code) || attempt >= 5) throw error;
      const seconds = 2 ** (attempt - 1);
      log(
        `PostgreSQL: ${error.code}, retrying in ${seconds}s (attempt ${attempt + 1}/5).`,
      );
      await sleep(seconds * 1000);
    }
  }
}
