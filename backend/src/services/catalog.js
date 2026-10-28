import { pool, transaction } from "../config/db.js";
import { AppError } from "../middlewares/errors.js";

// Resource names come only from these server-owned definitions, never from request data.
const definitions = {
  books: {
    fields: ["title", "author", "category", "isbn", "quantity"],
    search: ["title", "author", "isbn"],
  },
  readers: {
    fields: ["full_name", "email", "phone"],
    search: ["full_name", "email", "phone"],
  },
};
export async function list(resource, { q, page, limit, offset }) {
  const where = definitions[resource].search
    .map((field) => `${field} ILIKE $1`)
    .join(" OR ");
  // Repeatable-read gives count and rows the same database snapshot.
  return transaction(async (client) => {
    await client.query(
      "SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY",
    );
    const {
      rows: [{ total }],
    } = await client.query(
      `SELECT count(*)::int total FROM ${resource} WHERE ${where}`,
      [`%${q}%`],
    );
    const { rows } = await client.query(
      `SELECT * FROM ${resource} WHERE ${where} ORDER BY id DESC LIMIT $2 OFFSET $3`,
      [`%${q}%`, limit, offset],
    );
    return {
      data: rows,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  });
}
export async function get(resource, id, client = pool) {
  const { rows } = await client.query(`SELECT * FROM ${resource} WHERE id=$1`, [
    id,
  ]);
  if (!rows[0]) throw new AppError(404, "Không tìm thấy bản ghi.");
  return rows[0];
}
export async function create(resource, value) {
  const fields = [...definitions[resource].fields];
  if (resource === "books") {
    fields.push("available_quantity");
    value = { ...value, available_quantity: value.quantity };
  }
  const { rows } = await pool.query(
    `INSERT INTO ${resource} (${fields.join(",")}) VALUES (${fields.map((_, i) => `$${i + 1}`).join(",")}) RETURNING *`,
    fields.map((f) => value[f]),
  );
  return rows[0];
}
export async function update(resource, id, value) {
  return transaction(async (client) => {
    const {
      rows: [old],
    } = await client.query(`SELECT * FROM ${resource} WHERE id=$1 FOR UPDATE`, [
      id,
    ]);
    if (!old) throw new AppError(404, "Không tìm thấy bản ghi.");
    const fields = [...definitions[resource].fields];
    if (resource === "books") {
      const borrowed = old.quantity - old.available_quantity;
      if (value.quantity < borrowed)
        throw new AppError(
          409,
          `Đang có ${borrowed} bản được mượn. Tổng số lượng không được nhỏ hơn số này.`,
        );
      fields.push("available_quantity");
      value = { ...value, available_quantity: value.quantity - borrowed };
    }
    const { rows } = await client.query(
      `UPDATE ${resource} SET ${fields.map((f, i) => `${f}=$${i + 1}`).join(",")} WHERE id=$${fields.length + 1} RETURNING *`,
      [...fields.map((f) => value[f]), id],
    );
    return rows[0];
  });
}
export async function remove(resource, id) {
  const result = await pool.query(
    `DELETE FROM ${resource} WHERE id=$1 RETURNING id`,
    [id],
  );
  if (!result.rowCount) throw new AppError(404, "Không tìm thấy bản ghi.");
  return result.rows[0];
}
