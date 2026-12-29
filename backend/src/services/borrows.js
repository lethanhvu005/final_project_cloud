import { pool, transaction } from "../config/db.js";
import { AppError } from "../middlewares/errors.js";

export const joined = `SELECT br.*, b.title AS book_title, b.author, b.cover_url, b.category AS book_category, r.full_name AS reader_name,
  CASE WHEN br.status='RETURNED' THEN 'RETURNED' WHEN br.due_date<CURRENT_DATE THEN 'OVERDUE' ELSE 'BORROWED' END AS display_status
  FROM borrow_records br JOIN books b ON b.id=br.book_id JOIN readers r ON r.id=br.reader_id`;
export async function list({ q, status, page, limit, offset }) {
  const where = ` WHERE (b.title ILIKE $1 OR r.full_name ILIKE $1) AND
    ($2='ALL' OR ($2='RETURNED' AND br.status='RETURNED') OR
    ($2='BORROWED' AND br.status='BORROWED' AND br.due_date>=CURRENT_DATE) OR
    ($2='OVERDUE' AND br.status='BORROWED' AND br.due_date<CURRENT_DATE))`;
  return transaction(async (client) => {
    await client.query(
      "SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY",
    );
    const {
      rows: [{ total }],
    } = await client.query(
      `SELECT count(*)::int total FROM (${joined}${where}) records`,
      [`%${q}%`, status],
    );
    const { rows } = await client.query(
      `${joined}${where} ORDER BY br.id DESC LIMIT $3 OFFSET $4`,
      [`%${q}%`, status, limit, offset],
    );
    return {
      data: rows,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  });
}
export async function borrow(value) {
  return transaction(async (client) => {
    const {
      rows: [{ today }],
    } = await client.query("SELECT CURRENT_DATE::text today");
    if (value.borrow_date > today)
      throw new AppError(400, "The checkout date cannot be in the future.");
    const {
      rows: [book],
    } = await client.query("SELECT * FROM books WHERE id=$1 FOR UPDATE", [
      value.book_id,
    ]);
    if (!book) throw new AppError(404, "Book not found.");
    if (book.available_quantity === 0)
      throw new AppError(409, "No copies are available for checkout.");
    const { rowCount } = await client.query(
      "SELECT id FROM readers WHERE id=$1 FOR KEY SHARE",
      [value.reader_id],
    );
    if (!rowCount) throw new AppError(404, "Reader not found.");
    const {
      rows: [record],
    } = await client.query(
      "INSERT INTO borrow_records(book_id,reader_id,borrow_date,due_date) VALUES($1,$2,$3,$4) RETURNING *",
      [value.book_id, value.reader_id, value.borrow_date, value.due_date],
    );
    await client.query(
      "UPDATE books SET available_quantity=available_quantity-1 WHERE id=$1",
      [value.book_id],
    );
    return record;
  });
}
export async function returnBook(id, value) {
  return transaction(async (client) => {
    const {
      rows: [record],
    } = await client.query(
      "SELECT * FROM borrow_records WHERE id=$1 FOR UPDATE",
      [id],
    );
    if (!record) throw new AppError(404, "Loan not found.");
    if (record.status === "RETURNED")
      throw new AppError(409, "This book has already been returned.");
    const {
      rows: [{ today }],
    } = await client.query("SELECT CURRENT_DATE::text today");
    const date = value.return_date || today;
    if (date < record.borrow_date || date > today)
      throw new AppError(
        400,
        "The return date must be between the checkout date and today.",
      );
    await client.query("SELECT id FROM books WHERE id=$1 FOR UPDATE", [
      record.book_id,
    ]);
    await client.query(
      "UPDATE books SET available_quantity=available_quantity+1 WHERE id=$1",
      [record.book_id],
    );
    const {
      rows: [updated],
    } = await client.query(
      "UPDATE borrow_records SET status='RETURNED',return_date=$1 WHERE id=$2 RETURNING *",
      [date, id],
    );
    return updated;
  });
}
export async function dashboard() {
  return transaction(async (client) => {
    await client.query(
      "SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY",
    );
    const {
      rows: [stats],
    } = await client.query(`SELECT
      (SELECT count(*)::int FROM books) total_books,
      (SELECT count(*)::int FROM readers) total_readers,
      (SELECT coalesce(sum(quantity),0)::int FROM books) total_copies,
      (SELECT coalesce(sum(available_quantity),0)::int FROM books) available_copies,
      (SELECT count(*)::int FROM borrow_records WHERE status='BORROWED') active_borrows,
      (SELECT count(*)::int FROM borrow_records WHERE status='BORROWED' AND due_date<CURRENT_DATE) overdue_borrows`);
    const { rows: recent_borrows } = await client.query(
      `${joined} ORDER BY br.id DESC LIMIT 5`,
    );
    const { rows: categories } = await client.query(
      "SELECT coalesce(nullif(category,''),'Uncategorized') name, count(*)::int count FROM books GROUP BY 1 ORDER BY count(*) DESC LIMIT 5",
    );
    const { rows: featured_books } = await client.query(
      "SELECT id, title, author, category, isbn, quantity, available_quantity, cover_url FROM books ORDER BY available_quantity DESC, id ASC LIMIT 6",
    );
    return { ...stats, recent_borrows, categories, featured_books };
  });
}
