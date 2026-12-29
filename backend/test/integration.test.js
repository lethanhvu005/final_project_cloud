import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import request from "supertest";
import { app } from "../src/app.js";
import { pool } from "../src/config/db.js";
test("Book filters, summaries and pagination use the same matching records", async () => {
  const prefix = `Filter-${Date.now()}`;
  for (const [title, quantity, category] of [
    [`${prefix} B`, 0, prefix],
    [`${prefix} A`, 3, prefix],
    [`${prefix} C`, 8, `${prefix}-other`],
  ]) {
    assert.equal(
      (
        await api
          .post("/api/books")
          .send({ title, author: "Filter author", quantity, category })
      ).status,
      201,
    );
  }
  const response = await api
    .get("/api/books")
    .query({ q: prefix, category: prefix, sort: "name", limit: 1 });
  assert.equal(response.status, 200);
  assert.equal(response.body.pagination.total, 2);
  assert.equal(response.body.data[0].title, `${prefix} A`);
  assert.equal(response.body.summary.total_copies, 3);
  assert.equal(response.body.summary.available_copies, 3);
  assert.ok(response.body.categories.includes(prefix));
  const empty = await api
    .get("/api/books")
    .query({ q: prefix, category: prefix, availability: "EMPTY" });
  assert.equal(empty.body.pagination.total, 1);
  assert.equal(empty.body.data[0].quantity, 0);
  const available = await api
    .get("/api/books")
    .query({ q: prefix, availability: "AVAILABLE", sort: "stock" });
  assert.equal(available.body.pagination.total, 2);
  assert.equal(available.body.data[0].quantity, 3);
  const injected = await api
    .get("/api/books")
    .query({ category: "' OR 1=1 --" });
  assert.equal(injected.body.pagination.total, 0);
  for (const query of [
    { availability: "BAD" },
    { sort: "title; DROP TABLE books" },
  ])
    assert.equal((await api.get("/api/books").query(query)).status, 400);
  // Remove only the three unused records created in this case.
  for (const row of (await api.get("/api/books").query({ q: prefix })).body
    .data)
    await api.delete(`/api/books/${row.id}`);
});
if (process.env.LIBRARY_TEST_DATABASE !== "1")
  throw new Error("Run npm test to use an isolated temporary database.");
const api = request(app);
let sequence = 0;
async function book(quantity = 1) {
  const r = await api.post("/api/books").send({
    title: `Test book ${++sequence}`,
    author: "Test author",
    isbn: `TEST-${sequence}`,
    category: "Test",
    quantity,
  });
  assert.equal(r.status, 201);
  return r.body.data;
}
async function reader() {
  const r = await api.post("/api/readers").send({
    full_name: `Test reader ${++sequence}`,
    email: `test-${sequence}@example.com`,
    phone: "0901234567",
  });
  assert.equal(r.status, 201);
  return r.body.data;
}
async function dates() {
  return (
    await pool.query(
      "SELECT CURRENT_DATE::text today,(CURRENT_DATE-2)::text past,(CURRENT_DATE-1)::text yesterday,(CURRENT_DATE+14)::text future",
    )
  ).rows[0];
}
async function borrow(b, r, overdue = false) {
  const d = await dates();
  return api.post("/api/borrows").send({
    book_id: b.id,
    reader_id: r.id,
    borrow_date: overdue ? d.past : d.today,
    due_date: overdue ? d.yesterday : d.future,
  });
}
before(async () => {
  await pool.query(
    await readFile(
      new URL("../../database/schema.sql", import.meta.url),
      "utf8",
    ),
  );
});
after(async () => {
  await pool.end();
});
test("Schema and seed can run twice without loss or duplicate seed data", async () => {
  const schema = await readFile(
    new URL("../../database/schema.sql", import.meta.url),
    "utf8",
  );
  const seed = await readFile(
    new URL("../../database/seed.sql", import.meta.url),
    "utf8",
  );
  await pool.query(seed);
  await pool.query(schema);
  await pool.query(seed);
  assert.equal(
    (await pool.query("SELECT count(*)::int n FROM books")).rows[0].n,
    10,
  );
  assert.equal(
    (await pool.query("SELECT count(*)::int n FROM readers")).rows[0].n,
    5,
  );
});
test("Health checks PostgreSQL and unknown routes return JSON 404", async () => {
  assert.equal((await api.get("/api/health")).body.data.database, "connected");
  assert.equal((await api.get("/api/missing")).status, 404);
});
test("Books CRUD, title/author/ISBN search and pagination", async () => {
  const b = await book(4);
  for (const q of [b.title, b.author, b.isbn]) {
    const r = await api.get("/api/books/search").query({ q });
    assert.equal(r.status, 200);
    assert.ok(r.body.data.some((v) => v.id === b.id));
  }
  const updated = await api
    .put(`/api/books/${b.id}`)
    .send({
      title: "Changed",
      author: "Changed author",
      quantity: 7,
      cover_url: "/covers/clean-code.svg",
    });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.available_quantity, 7);
  assert.equal(updated.body.data.cover_url, "/covers/clean-code.svg");
  assert.equal(
    (
      await api
        .put(`/api/books/${b.id}`)
        .send({
          title: "Changed",
          author: "Changed author",
          quantity: 7,
          cover_url: "javascript:alert(1)",
        })
    ).status,
    400,
  );
  assert.equal(
    (await api.get("/api/books").query({ limit: 2, page: 2 })).body.data.length,
    2,
  );
  assert.equal((await api.delete(`/api/books/${b.id}`)).status, 200);
  assert.equal((await api.get(`/api/books/${b.id}`)).status, 404);
});
test("Readers CRUD, search and case-insensitive unique email", async () => {
  const r = await reader();
  assert.equal(
    (await api.get("/api/readers").query({ q: r.email })).body.data[0].id,
    r.id,
  );
  assert.equal(
    (
      await api
        .post("/api/readers")
        .send({ full_name: "Duplicate", email: r.email.toUpperCase() })
    ).status,
    409,
  );
  assert.equal(
    (
      await api
        .put(`/api/readers/${r.id}`)
        .send({ full_name: "Updated", email: "", phone: "" })
    ).status,
    200,
  );
  assert.equal((await api.delete(`/api/readers/${r.id}`)).status, 200);
  assert.equal((await api.get(`/api/readers/${r.id}`)).status, 404);
});
test("Book validation returns English field errors", async () => {
  const response = await api.post("/api/books").send({
    title: " ",
    author: "A",
    quantity: 1,
  });
  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid input.");
  assert.deepEqual(response.body.errors, [
    { field: "title", message: "This field is required." },
  ]);
});

test("Reject invalid bodies, IDs, query params, dates and duplicate ISBN", async () => {
  const b = await book();
  assert.equal(
    (
      await api
        .post("/api/books")
        .send({ title: " ", author: "A", quantity: -1 })
    ).status,
    400,
  );
  assert.equal(
    (
      await api
        .post("/api/books")
        .send({ title: "A", author: "B", quantity: 1.5 })
    ).status,
    400,
  );
  assert.equal(
    (
      await api
        .post("/api/books")
        .send({ title: "A", author: "B", quantity: 1, isbn: b.isbn })
    ).status,
    409,
  );
  assert.equal(
    (
      await api
        .post("/api/books")
        .send({ title: "A", author: "B", quantity: 1, available_quantity: 8 })
    ).status,
    400,
  );
  for (const path of [
    "/api/books/nope",
    "/api/books?page=0",
    "/api/books?limit=101",
    "/api/borrows?status=INVALID",
    "/api/readers?q[x]=1",
  ])
    assert.equal((await api.get(path)).status, 400);
  const r = await reader();
  for (const body of [
    { borrow_date: "2026-02-30", due_date: "2026-03-10" },
    { borrow_date: "2026-03-02", due_date: "2026-03-01" },
    { borrow_date: "2099-01-01", due_date: "2099-01-02" },
  ])
    assert.equal(
      (
        await api
          .post("/api/borrows")
          .send({ book_id: b.id, reader_id: r.id, ...body })
      ).status,
      400,
    );
});
test("Parameterized search cannot inject SQL", async () => {
  const r = await api
    .get("/api/books/search")
    .query({ q: "' OR 1=1; DROP TABLE books; --" });
  assert.equal(r.status, 200);
  assert.equal(r.body.data.length, 0);
  assert.equal((await api.get("/api/books")).status, 200);
});
test("Borrow and return update stock exactly once; preserve history", async () => {
  const b = await book(2),
    r = await reader(),
    created = await borrow(b, r);
  assert.equal(created.status, 201);
  assert.equal(
    (await api.get(`/api/books/${b.id}`)).body.data.available_quantity,
    1,
  );
  assert.equal((await api.delete(`/api/books/${b.id}`)).status, 409);
  assert.equal((await api.delete(`/api/readers/${r.id}`)).status, 409);
  const id = created.body.data.id;
  assert.equal(
    (await api.patch(`/api/borrows/${id}/return`).send({})).status,
    200,
  );
  assert.equal(
    (await api.patch(`/api/borrows/${id}/return`).send({})).status,
    409,
  );
  assert.equal(
    (await api.get(`/api/books/${b.id}`)).body.data.available_quantity,
    2,
  );
  assert.equal((await api.delete(`/api/readers/${r.id}`)).status, 409);
});
test("Last copy: concurrent borrowers cannot overdraw inventory", async () => {
  const b = await book(1),
    r = await reader();
  const results = await Promise.all(
    Array.from({ length: 8 }, () => borrow(b, r)),
  );
  assert.equal(results.filter((v) => v.status === 201).length, 1);
  assert.equal(results.filter((v) => v.status === 409).length, 7);
  assert.equal(
    (await api.get(`/api/books/${b.id}`)).body.data.available_quantity,
    0,
  );
});
test("Concurrent returns increment stock only once", async () => {
  const b = await book(1),
    r = await reader(),
    record = (await borrow(b, r)).body.data;
  const results = await Promise.all(
    Array.from({ length: 6 }, () =>
      api.patch(`/api/borrows/${record.id}/return`).send({}),
    ),
  );
  assert.equal(results.filter((v) => v.status === 200).length, 1);
  assert.equal(results.filter((v) => v.status === 409).length, 5);
  assert.equal(
    (await api.get(`/api/books/${b.id}`)).body.data.available_quantity,
    1,
  );
});
test("Quantity edits preserve borrowed stock and reject shrinking below it", async () => {
  const b = await book(3),
    r = await reader();
  await borrow(b, r);
  assert.equal(
    (
      await api
        .put(`/api/books/${b.id}`)
        .send({ title: "Updated", author: "A", quantity: 0 })
    ).status,
    409,
  );
  const result = await api
    .put(`/api/books/${b.id}`)
    .send({ title: "Updated", author: "A", quantity: 5 });
  assert.equal(result.body.data.available_quantity, 4);
});
test("Missing reader rolls back inventory; missing book/record return 404", async () => {
  const b = await book(),
    r = await reader();
  assert.equal((await borrow(b, { id: 2147483647 })).status, 404);
  assert.equal(
    (await api.get(`/api/books/${b.id}`)).body.data.available_quantity,
    1,
  );
  assert.equal((await borrow({ id: 2147483647 }, r)).status, 404);
  assert.equal(
    (await api.patch("/api/borrows/2147483647/return").send({})).status,
    404,
  );
});
test("Overdue classification, filters, return date and dashboard", async () => {
  const b = await book(),
    r = await reader(),
    record = (await borrow(b, r, true)).body.data;
  const results = await api
    .get("/api/borrows")
    .query({ status: "OVERDUE", q: b.title });
  assert.equal(results.body.data[0].display_status, "OVERDUE");
  assert.equal(
    (await api.get("/api/borrows").query({ status: "BORROWED", q: b.title }))
      .body.data.length,
    0,
  );
  assert.equal(
    (
      await api
        .patch(`/api/borrows/${record.id}/return`)
        .send({ return_date: "2000-01-01" })
    ).status,
    400,
  );
  assert.equal(
    (
      await api
        .patch(`/api/borrows/${record.id}/return`)
        .send({ return_date: "2099-01-01" })
    ).status,
    400,
  );
  const stats = (await api.get("/api/dashboard/stats")).body.data;
  assert.ok(stats.overdue_borrows >= 1);
  assert.ok(stats.active_borrows >= stats.overdue_borrows);
  assert.ok(stats.recent_borrows.length <= 5);
});
test("CORS permits configured frontend and rejects unrelated origins", async () => {
  const allowed = await api
    .get("/api/health")
    .set("Origin", "http://localhost:5173");
  assert.equal(
    allowed.headers["access-control-allow-origin"],
    "http://localhost:5173",
  );
  assert.equal(
    (await api.get("/api/health").set("Origin", "https://untrusted.example"))
      .status,
    403,
  );
});
test("Malformed JSON is rejected without database details", async () => {
  const r = await api
    .post("/api/books")
    .set("Content-Type", "application/json")
    .send("{");
  assert.equal(r.status, 400);
  assert.equal(r.body.success, false);
  assert.ok(!JSON.stringify(r.body).includes("stack"));
});
