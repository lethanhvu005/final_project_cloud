import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { pool } from "../src/config/db.js";
const browser = await chromium.launch(
  process.env.CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH }
    : { channel: "msedge" },
);
const page = await browser.newPage({
  viewport: { width: 1440, height: 1080 },
  deviceScaleFactor: 1,
});
const suffix = Date.now().toString(),
  title = `UI test ${suffix}`,
  email = `ui-${suffix}@example.com`,
  isbn = `UI-${suffix}`;
const errors = [];
const shelf = page.locator(".book-gallery-grid");
async function expectShelf(columns) {
  await expect(
    page.getByRole("button", { name: "Shelf", pressed: true }),
  ).toBeVisible();
  await expect(shelf).toBeVisible();
  const tracks = await shelf.evaluate(
    (grid) => getComputedStyle(grid).gridTemplateColumns,
  );
  expect(tracks.split(" ")).toHaveLength(columns);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
page.on("pageerror", (e) => errors.push(e.message));
await mkdir("../docs/screenshots", { recursive: true });
try {
  await page.goto("http://localhost:5173/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { name: "Library overview", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".stat-card")).toHaveCount(4);
  await page.screenshot({
    path: "../docs/screenshots/dashboard-desktop.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Book catalog", exact: true }).click();
  await page.getByRole("button", { name: "Add book", exact: true }).click();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Author").fill("Test Author");
  await page.getByRole("dialog").getByLabel("Category").fill("Technology");
  await page.getByLabel("ISBN", { exact: true }).fill(isbn);
  await page.getByLabel("Total copies").fill("2");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search books" }).fill(title);
  await expect(shelf.getByRole("article")).toHaveCount(1);
  await expectShelf(4);
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: `Edit ${title}`, exact: true })
    .click();
  await page.getByLabel("Total copies").fill("3");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(shelf).toContainText("/ 3 available");
  await page.getByRole("button", { name: "Table", exact: true }).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody")).toContainText(title);
  await page.getByRole("button", { name: "Shelf", exact: true }).click();
  const reset = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname.endsWith("/books") && !url.searchParams.get("q");
  });
  await page.getByRole("button", { name: "Clear filters" }).click();
  const { data } = await (await reset).json();
  await expect(page.getByRole("textbox", { name: "Search books" })).toHaveValue(
    "",
  );
  await expect(shelf.getByRole("article")).toHaveCount(data.length);
  await expectShelf(4);
  await page.screenshot({
    path: "../docs/screenshots/books-desktop.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Readers", exact: true }).click();
  await page.getByRole("button", { name: "Add reader", exact: true }).click();
  await page.getByLabel("Full name").fill(`Test Reader ${suffix}`);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Phone number", { exact: true }).fill("0901234567");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await page
    .getByRole("link", { name: "Loans & returns", exact: true })
    .click();
  await page.getByRole("button", { name: "New loan", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Search books", exact: true })
    .fill(title);
  await page.getByRole("button", { name: new RegExp(title) }).click();
  await page
    .getByRole("textbox", { name: "Search readers", exact: true })
    .fill(email);
  await page.getByRole("button", { name: new RegExp(email) }).click();
  const today = (await pool.query("SELECT CURRENT_DATE::text date")).rows[0]
    .date;
  await page.getByLabel("Due date").fill(today);
  await page
    .getByRole("button", { name: "Check out book", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  const loan = page.getByRole("row").filter({ hasText: title });
  await loan.getByRole("button", { name: "Return", exact: true }).click();
  await page
    .getByRole("button", { name: "Confirm return", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(loan.getByText("Returned", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Returned", exact: true }).click();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  // A separate, unused book verifies the delete confirmation and API flow.
  await page.goto("http://localhost:5173/books");
  await page.getByRole("button", { name: "Add book", exact: true }).click();
  await page.getByLabel("Title").fill(`${title} extra`);
  await page.getByLabel("Author").fill("Test Author");
  await page.getByLabel("ISBN", { exact: true }).fill(`${isbn}-D`);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: `Delete ${title} extra`, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm deletion", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(`${title} extra`, { exact: true })).toHaveCount(
    0,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://localhost:5173/");
  await expect(page.locator(".stat-card")).toHaveCount(4);
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(
    page.getByRole("link", { name: "Book catalog", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Book catalog", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Book catalog", exact: true }),
  ).toBeVisible();
  await expectShelf(2);
  for (const [width, columns] of [
    [720, 3],
    [1280, 4],
    [1920, 4],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await expectShelf(columns);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://localhost:5173/");
  await expect(page.locator(".stat-card")).toHaveCount(4);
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
