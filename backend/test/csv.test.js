import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bookDescription,
  categoryLabel,
  categoryValue,
  countLabel,
} from "../../frontend/src/services/catalogText.js";
import { toCsv } from "../../frontend/src/services/csv.js";
import {
  buildGeneratedCover,
  resolveBookCoverUrl,
} from "../../frontend/src/services/covers.js";
test("CSV preserves Vietnamese, quotes, commas and line breaks", () => {
  assert.equal(
    toCsv(["Tên"], [['Sách, "hay"\nmới']]),
    '\uFEFF"Tên"\r\n"Sách, ""hay""\nmới"',
  );
});
test("CSV prevents spreadsheet formulas in untrusted values", () => {
  const csv = toCsv(["Tên"], [["=1+1"], ["  @SUM(1)"], ["+123"], [null], [12]]);
  assert.ok(csv.includes('"\'=1+1"'));
  assert.ok(csv.includes('"\'  @SUM(1)"'));
  assert.ok(csv.includes('"\'+123"'));
  assert.ok(csv.endsWith('""\r\n"12"'));
});
test("Book cover resolver maps custom URLs, seed ISBNs, titles and generated SVG fallbacks", () => {
  assert.equal(
    resolveBookCoverUrl({ cover_url: "https://example.com/cover.png" }),
    "https://example.com/cover.png",
  );
  assert.equal(
    resolveBookCoverUrl({ isbn: "9786041000001", title: "Khác" }),
    "/covers/hoa-vang.svg",
  );
  assert.equal(
    resolveBookCoverUrl({ title: "Clean Code", author: "Robert C. Martin" }),
    "/covers/clean-code.svg",
  );
  const generated = buildGeneratedCover({
    title: 'Sách <Mới> & "Thử nghiệm"',
    author: "Tác giả Việt",
    category: "Khoa học",
  });
  assert.ok(generated.startsWith("data:image/svg+xml;utf8,"));
  assert.ok(decodeURIComponent(generated).includes("&lt;Mới&gt;"));
});

test("English labels keep the stored category and custom text intact", () => {
  assert.equal(categoryLabel("Công nghệ"), "Technology");
  assert.equal(categoryLabel(null), "Uncategorized");
  assert.equal(categoryValue("Technology", ["Công nghệ"]), "Công nghệ");
  assert.equal(categoryValue("Technology", [], "Công nghệ"), "Công nghệ");
  assert.equal(categoryValue("New category", []), "New category");
  assert.equal(bookDescription("Custom summary"), "Custom summary");
  assert.equal(countLabel(1, "copy", "copies"), "1 copy");
  assert.equal(countLabel(0, "copy", "copies"), "0 copies");
});
