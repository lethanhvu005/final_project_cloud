import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { pool } from "../src/config/db.js";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1080 },
  deviceScaleFactor: 1,
});
const suffix = Date.now().toString(),
  title = `Kiểm thử giao diện ${suffix}`,
  email = `ui-${suffix}@example.com`,
  isbn = `UI-${suffix}`;
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await mkdir("../docs/screenshots", { recursive: true });
try {
  await page.goto("http://localhost:5173/");
  await expect(
    page.getByRole("heading", { name: "Tổng quan thư viện", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".stat-card")).toHaveCount(4);
  await page.screenshot({
    path: "../docs/screenshots/dashboard-desktop.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Quản lý sách", exact: true }).click();
  await page.getByRole("button", { name: "Thêm sách", exact: true }).click();
  await page.getByLabel("Tên sách").fill(title);
  await page.getByLabel("Tác giả").fill("Người kiểm thử");
  await page.getByLabel("Thể loại", { exact: true }).fill("Công nghệ");
  await page.getByLabel("ISBN", { exact: true }).fill(isbn);
  await page.getByLabel("Tổng số lượng").fill("2");
  await page.getByRole("button", { name: "Lưu thông tin" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("textbox", { name: "Tìm kiếm sách" }).fill(title);
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: `Sửa ${title}`, exact: true }).click();
  await page.getByLabel("Tổng số lượng").fill("3");
  await page.getByRole("button", { name: "Lưu thông tin" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("tbody")).toContainText("/ 3");
  await page.getByRole("textbox", { name: "Tìm kiếm sách" }).fill("");
  await expect(page.locator("tbody tr").first()).toBeVisible();
  await page.screenshot({
    path: "../docs/screenshots/books-desktop.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Độc giả", exact: true }).click();
  await page.getByRole("button", { name: "Thêm độc giả", exact: true }).click();
  await page.getByLabel("Họ và tên").fill(`Độc giả thử ${suffix}`);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Số điện thoại", { exact: true }).fill("0901234567");
  await page.getByRole("button", { name: "Lưu thông tin" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await page
    .getByRole("link", { name: "Mượn & trả sách", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Tạo phiếu mượn", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Tìm sách", exact: true })
    .fill(title);
  await page.getByRole("button", { name: new RegExp(title) }).click();
  await page
    .getByRole("textbox", { name: "Tìm độc giả", exact: true })
    .fill(email);
  await page.getByRole("button", { name: new RegExp(email) }).click();
  const today = (await pool.query("SELECT CURRENT_DATE::text date")).rows[0]
    .date;
  await page.getByLabel("Hạn trả").fill(today);
  await page
    .getByRole("button", { name: "Xác nhận mượn", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Trả sách", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Xác nhận trả sách", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.locator("tbody").getByText("Đã trả", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Đã trả", exact: true }).click();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  // A separate, unused book verifies the delete confirmation and API flow.
  await page.goto("http://localhost:5173/books");
  await page.getByRole("button", { name: "Thêm sách", exact: true }).click();
  await page.getByLabel("Tên sách").fill(`${title} xóa`);
  await page.getByLabel("Tác giả").fill("Người kiểm thử");
  await page.getByLabel("ISBN", { exact: true }).fill(`${isbn}-D`);
  await page.getByRole("button", { name: "Lưu thông tin" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: `Xóa ${title} xóa`, exact: true })
    .click();
  await page.getByRole("button", { name: "Xác nhận xóa", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(`${title} xóa`, { exact: true })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://localhost:5173/");
  await expect(
    page.getByText("Tri thức được sẻ chia.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mở menu" }).click();
  await expect(
    page.getByRole("link", { name: "Quản lý sách", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Quản lý sách", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Quản lý sách", exact: true }),
  ).toBeVisible();
  if (
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
  )
    throw new Error("Mobile page overflows viewport");
  await page.goto("http://localhost:5173/");
  await expect(
    page.getByText("Tri thức được sẻ chia.", { exact: false }),
  ).toBeVisible();
  await page.screenshot({
    path: "../docs/screenshots/dashboard-mobile.png",
    fullPage: true,
  });
  if (errors.length) throw new Error(`Browser errors: ${errors.join("; ")}`);
  console.log(
    "BROWSER_SMOKE_SUCCESS: CRUD, reader, borrow/return, filter, route reload, mobile navigation; no JavaScript errors.",
  );
} catch (error) {
  await page.screenshot({
    path: "../docs/screenshots/failure.png",
    fullPage: true,
  });
  console.error(error);
  process.exitCode = 1;
} finally {
  // Only remove records bearing this run's generated unique identifiers.
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "DELETE FROM borrow_records WHERE book_id IN (SELECT id FROM books WHERE isbn=$1) AND reader_id IN (SELECT id FROM readers WHERE email=$2)",
      [isbn, email],
    );
    await client.query("DELETE FROM books WHERE isbn=ANY($1::text[])", [
      [isbn, `${isbn}-D`],
    ]);
    await client.query("DELETE FROM readers WHERE email=$1", [email]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
    await browser.close();
  }
}
