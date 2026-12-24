import test from "node:test";
import assert from "node:assert/strict";
import { databaseTarget, connectForInit } from "../src/config/connection.js";
test("target logs omit credentials and endpoint", () => {
  assert.deepEqual(
    databaseTarget("postgres://reader:secret@ep-demo.neon.tech/db"),
    { neon: true, label: "Neon / port 5432" },
  );
  assert.equal(
    databaseTarget("postgres://localhost:55432/lib").label,
    "localhost / port 55432",
  );
  assert.throws(() => databaseTarget("bad"), /DATABASE_URL/);
});
test("retry refused connections with bounded delay", async () => {
  let calls = 0;
  const delays = [];
  const pool = {
    connect() {
      if (++calls < 3)
        throw Object.assign(new Error(), { code: "ECONNREFUSED" });
      return "connected";
    },
  };
  assert.equal(
    await connectForInit(
      pool,
      (d) => delays.push(d),
      () => {},
    ),
    "connected",
  );
  assert.deepEqual(delays, [1000, 2000]);
});
test("stop after five connection failures and immediately on bad credentials", async () => {
  for (const [code, expected] of [
    ["ECONNREFUSED", 5],
    ["28P01", 1],
  ]) {
    let calls = 0;
    await assert.rejects(
      connectForInit(
        {
          connect() {
            calls++;
            throw Object.assign(new Error(), { code });
          },
        },
        () => {},
        () => {},
      ),
      { code },
    );
    assert.equal(calls, expected);
  }
});
