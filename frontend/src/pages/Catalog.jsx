import { useState } from "react";
import {
  Download,
  Image as ImageIcon,
  LayoutGrid,
  LayoutList,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { api, errorMessage } from "../services/api";
import {
  categoryLabel,
  categoryValue,
  countLabel,
  bookDescription,
} from "../services/catalogText";
import { downloadCsv } from "../services/csv";
import { useApi, useDebounce } from "../hooks/useApi";
import BookCover, { COVER_PRESETS } from "../components/BookCover";
import {
  Modal,
  PageHeading,
  Pagination,
  State,
  useToast,
} from "../components/UI";

const bookFields = [
  ["title", "Title", "text", 200, true, "e.g. The Hobbit"],
  ["author", "Author", "text", 150, true, "e.g. J. R. R. Tolkien"],
  ["category", "Category", "text", 100, false, "e.g. Fantasy"],
  ["isbn", "ISBN", "text", 20, false, "e.g. 9780547928227"],
  ["quantity", "Total copies", "number", null, true, ""],
  [
    "cover_url",
    "Cover image URL (optional)",
    "text",
    500,
    false,
    "Paste an image URL or choose a cover above",
  ],
];

const readerFields = [
  ["full_name", "Full name", "text", 150, true, "e.g. Alex Morgan"],
  ["email", "Email", "email", 150, false, "alex@example.com"],
  ["phone", "Phone number", "tel", 20, false, "0901234567"],
];

export default function Catalog({ resource }) {
  const isBook = resource === "books",
    noun = isBook ? "book" : "reader";
  const [search, setSearch] = useState(""),
    [page, setPage] = useState(1),
    [viewMode, setViewMode] = useState("grid"),
    [editing, setEditing] = useState(null),
    [deleting, setDeleting] = useState(null),
    [previewBook, setPreviewBook] = useState(null),
    [busy, setBusy] = useState(false),
    [formError, setFormError] = useState("");
  const q = useDebounce(search);
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [limit, setLimit] = useState(10);
  const result = useApi(`/${resource}`, {
    q,
    page,
    limit,
    category,
    availability,
    sort,
  });
  const toast = useToast();
  const rows = result.data?.data || [];
  const fields = isBook ? bookFields : readerFields;

  function exportPage() {
    const columns = isBook
      ? [
          ["id", "ID"],
          ["title", "Title"],
          ["author", "Author"],
          ["category", "Category"],
          ["isbn", "ISBN"],
          ["quantity", "Total copies"],
          ["available_quantity", "Available copies"],
        ]
      : [
          ["id", "ID"],
          ["full_name", "Full name"],
          ["email", "Email"],
          ["phone", "Phone number"],
        ];
    downloadCsv(
      `${resource}-page-${page}.csv`,
      columns.map((c) => c[1]),
      rows.map((row) =>
        columns.map(([key]) =>
          key === "category" && row.category
            ? categoryLabel(row.category)
            : row[key],
        ),
      ),
    );
    toast(`Exported ${countLabel(rows.length, "record")} from this page.`);
  }

  function edit(row = {}) {
    const values = Object.fromEntries(
      fields.map(([key]) => [key, row[key] ?? (key === "quantity" ? 1 : "")]),
    );
    if (row.id) values.id = row.id;
    if (isBook && row.category) {
      values.originalCategory = row.category;
      values.category = categoryLabel(row.category);
    }
    setEditing(values);
    setFormError("");
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setFormError("");
    const { id, originalCategory, ...body } = editing;
    if (isBook) {
      body.quantity = Number(body.quantity);
      body.category = categoryValue(
        body.category,
        result.data?.categories,
        originalCategory,
      );
      if (!body.cover_url?.trim()) delete body.cover_url;
    }
    try {
      await api[id ? "put" : "post"](`/${resource}${id ? `/${id}` : ""}`, body);
      setEditing(null);
      toast(`${isBook ? "Book" : "Reader"} ${id ? "updated" : "added"}.`);
      result.reload();
    } catch (error) {
      setFormError(errorMessage(error));
      toast(errorMessage(error), "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await api.delete(`/${resource}/${deleting.id}`);
      setDeleting(null);
      toast(`${isBook ? "Book" : "Reader"} deleted.`);
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else result.reload();
    } catch (error) {
      toast(errorMessage(error), "error");
    } finally {
      setBusy(false);
    }
  }

  const addButton = (
    <button className="button primary" onClick={() => edit()}>
      <Plus size={18} />
      Add {noun}
    </button>
  );

  return (
    <>
      {!isBook && (
        <PageHeading
          eyebrow="MEMBERSHIP"
          title="Readers"
          description="Manage reader profiles and contact details."
          action={addButton}
        />
      )}

      <section className={isBook ? "panel book-catalog" : "panel"}>
        <div className="catalog-toolbar">
          {isBook ? (
            <h1>Book catalog</h1>
          ) : (
            <div className="flex items-center gap-3">
              <span className="section-icon">
                <Users size={21} />
              </span>
              <h2>Reader directory</h2>
              <span className="count-label">
                {result.data?.pagination?.total ?? "—"}
              </span>
            </div>
          )}

          <div className="toolbar-right">
            {isBook && (
              <div
                className="view-toggle"
                role="group"
                aria-label="Catalog view"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "table"}
                  aria-label="Table"
                  onClick={() => setViewMode("table")}
                  title="Table view"
                >
                  <LayoutList size={15} />
                  <span>Table</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "grid"}
                  aria-label="Shelf"
                  onClick={() => setViewMode("grid")}
                  title="Shelf view"
                >
                  <LayoutGrid size={15} />
                  <span>Shelf</span>
                </button>
              </div>
            )}
            <label className="search-box">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={
                  isBook
                    ? "Title, author, ISBN…"
                    : "Name, email or phone number…"
                }
                aria-label={`Search ${resource}`}
                maxLength={200}
              />
            </label>
          </div>
          {isBook && addButton}
        </div>

        <div className="catalog-filters">
          {isBook && (
            <>
              <label>
                Category
                <select
                  aria-label="Category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All categories</option>
                  {[
                    ...new Set([
                      ...(result.data?.categories || []),
                      ...(category ? [category] : []),
                    ]),
                  ]
                    .sort((a, b) =>
                      categoryLabel(a).localeCompare(categoryLabel(b), "en"),
                    )
                    .map((value) => (
                      <option key={value} value={value}>
                        {categoryLabel(value)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Availability
                <select
                  aria-label="Availability"
                  value={availability}
                  onChange={(e) => {
                    setAvailability(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="ALL">All statuses</option>
                  <option value="AVAILABLE">Available</option>
                  <option value="EMPTY">Unavailable</option>
                </select>
              </label>
            </>
          )}
          <label>
            Sort by
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="name">{isBook ? "Title A–Z" : "Name A–Z"}</option>
              {isBook && <option value="stock">Fewest available</option>}
            </select>
          </label>
          <label>
            Per page
            <select
              aria-label="Per page"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            >
              {[10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n} records
                </option>
              ))}
            </select>
          </label>
          <button
            className="button secondary"
            onClick={() => {
              setSearch("");
              setCategory("");
              setAvailability("ALL");
              setSort("newest");
              setPage(1);
            }}
          >
            <RotateCcw size={14} />
            Clear filters
          </button>
          <button
            className="button secondary"
            disabled={result.loading || !!result.error || !rows.length}
            onClick={exportPage}
            aria-label="Export this page as CSV"
            title="Export this page as CSV"
          >
            <Download size={14} />
            <span>
              Export CSV<span className="csv-scope"> (this page)</span>
            </span>
          </button>
        </div>

        {isBook && !result.loading && !result.error && result.data?.summary && (
          <p className="catalog-summary" role="status">
            <span>
              Results: <strong>{result.data.pagination.total}</strong>{" "}
              {result.data.pagination.total === 1 ? "title" : "titles"}
            </span>
            <span>
              <strong>{result.data.summary.total_copies}</strong>{" "}
              {result.data.summary.total_copies === 1 ? "copy" : "copies"}
            </span>
            <span>
              <strong>{result.data.summary.available_copies}</strong> available
            </span>
            <span>
              <strong>
                {result.data.summary.total_copies -
                  result.data.summary.available_copies}
              </strong>{" "}
              on loan
            </span>
          </p>
        )}

        <State
          loading={result.loading}
          error={result.error}
          empty={!rows.length}
          retry={result.reload}
        />

        {!result.loading &&
          !result.error &&
          rows.length > 0 &&
          (isBook && viewMode === "grid" ? (
            <div className="book-gallery-grid">
              {rows.map((row, index) => (
                <article className="book-gallery-card" key={row.id}>
                  <button
                    type="button"
                    aria-label={`View details for ${row.title}`}
                    className="book-gallery-visual"
                    onClick={() => setPreviewBook(row)}
                  >
                    <BookCover book={row} index={index} size="lg" />
                    <span
                      className={`badge floating-badge ${row.available_quantity ? "green" : "gray"}`}
                    >
                      <i />
                      {row.available_quantity ? "Available" : "Unavailable"}
                    </span>
                  </button>
                  <div className="book-gallery-body">
                    <span
                      className="category-chip"
                      title={categoryLabel(row.category)}
                    >
                      {categoryLabel(row.category)}
                    </span>
                    <h3 title={row.title}>{row.title}</h3>
                    <p className="book-gallery-author" title={row.author}>
                      {row.author}
                    </p>
                    <div className="book-gallery-meta">
                      <span>
                        <strong>{row.available_quantity}</strong> /{" "}
                        {row.quantity} available
                      </span>
                      <span className="isbn">{row.isbn || "No ISBN"}</span>
                    </div>
                    <div className="book-gallery-actions">
                      <button
                        type="button"
                        className="button secondary sm"
                        aria-label={`Edit ${row.title}`}
                        onClick={() => edit(row)}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="icon-button danger-icon"
                        aria-label={`Delete ${row.title}`}
                        title="Delete"
                        onClick={() => setDeleting(row)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {(isBook
                      ? [
                          "TITLE",
                          "CATEGORY",
                          "ISBN",
                          "COPIES",
                          "STATUS",
                          "ACTIONS",
                        ]
                      : ["READER", "EMAIL", "PHONE NUMBER", "ACTIONS"]
                    ).map((v) => (
                      <th key={v}>{v}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={row.id}>
                      {isBook ? (
                        <>
                          <td>
                            <div className="book-cell">
                              <button
                                type="button"
                                className="cover-preview-trigger"
                                onClick={() => setPreviewBook(row)}
                                title="View book details"
                              >
                                <BookCover book={row} index={index} size="md" />
                              </button>
                              <div>
                                <strong>{row.title}</strong>
                                <small>{row.author}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="category-chip">
                              {categoryLabel(row.category)}
                            </span>
                          </td>
                          <td className="isbn">{row.isbn || "—"}</td>
                          <td>
                            <strong>
                              {row.available_quantity}
                              <span className="text-slate-400 font-normal">
                                {" "}
                                / {row.quantity}
                              </span>
                            </strong>
                            <small>available</small>
                          </td>
                          <td>
                            <span
                              className={`badge ${row.available_quantity ? "green" : "gray"}`}
                            >
                              <i />
                              {row.available_quantity
                                ? "Available"
                                : "Unavailable"}
                            </span>
                          </td>
                        </>
                      ) : (
                        <>
                          <td>
                            <div className="book-cell">
                              <span
                                className={`reader-avatar cover-${index % 4}`}
                              >
                                {row.full_name
                                  .split(" ")
                                  .slice(-2)
                                  .map((s) => s[0])
                                  .join("")}
                              </span>
                              <div>
                                <strong>{row.full_name}</strong>
                                <small>
                                  Reader #{String(row.id).padStart(4, "0")}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td>{row.email || "—"}</td>
                          <td>{row.phone || "—"}</td>
                        </>
                      )}
                      <td>
                        <div className="row-actions">
                          <button
                            className="icon-button"
                            aria-label={`Edit ${row.title || row.full_name}`}
                            title="Edit"
                            onClick={() => edit(row)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="icon-button danger-icon"
                            aria-label={`Delete ${row.title || row.full_name}`}
                            title="Delete"
                            onClick={() => setDeleting(row)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

        {!result.error && !result.loading && (
          <Pagination value={result.data?.pagination} onChange={setPage} />
        )}
      </section>

      <p className="page-tip">
        {isBook
          ? "Select a cover to view book details. A cover is generated if no image is available."
          : "Readers with a loan history cannot be deleted."}
      </p>

      {previewBook && (
        <Modal title="Book details" onClose={() => setPreviewBook(null)}>
          <div className="book-detail-modal">
            <div className="book-detail-cover">
              <BookCover book={previewBook} size="xl" />
            </div>
            <div className="book-detail-info">
              <span className="category-chip">
                {categoryLabel(previewBook.category)}
              </span>
              <h3>{previewBook.title}</h3>
              <p className="book-detail-author">Author: {previewBook.author}</p>
              {previewBook.description && (
                <p className="synopsis">
                  {bookDescription(previewBook.description)}
                </p>
              )}
              <div className="book-detail-stats">
                <div>
                  <small>ISBN</small>
                  <strong>{previewBook.isbn || "Not provided"}</strong>
                </div>
                <div>
                  <small>Availability</small>
                  <strong>
                    {previewBook.available_quantity} / {previewBook.quantity}{" "}
                    available
                  </strong>
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setPreviewBook(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="button primary"
                  onClick={() => {
                    const target = previewBook;
                    setPreviewBook(null);
                    edit(target);
                  }}
                >
                  <Pencil size={15} /> Edit book
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {editing && (
        <Modal
          title={`${editing.id ? "Edit" : "Add"} ${noun}`}
          onClose={() => setEditing(null)}
          busy={busy}
        >
          <form onSubmit={save}>
            {isBook && (
              <div className="book-form-preview">
                <BookCover book={editing} size="lg" />
                <div>
                  <span className="preview-badge">
                    <ImageIcon size={13} /> Cover preview
                  </span>
                  <strong>{editing.title || "Book title"}</strong>
                  <p>
                    {editing.author || "Author"} ·{" "}
                    {editing.category || "Category"}
                  </p>
                  <div className="cover-preset-row">
                    {COVER_PRESETS.map(([url, label]) => (
                      <button
                        type="button"
                        key={url}
                        className={`preset-chip ${editing.cover_url === url ? "active" : ""}`}
                        onClick={() =>
                          setEditing({
                            ...editing,
                            cover_url: editing.cover_url === url ? "" : url,
                          })
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div className="form-grid">
              {fields.map(([key, label, type, max, required, placeholder]) => (
                <label
                  className={
                    key === "title" ||
                    key === "full_name" ||
                    key === "cover_url"
                      ? "full-width"
                      : ""
                  }
                  key={key}
                >
                  {label}
                  {required && <span className="required"> *</span>}
                  <input
                    autoFocus={key === fields[0][0]}
                    type={type}
                    value={editing[key] ?? ""}
                    required={required}
                    placeholder={placeholder || undefined}
                    maxLength={max || undefined}
                    min={type === "number" ? 0 : undefined}
                    max={type === "number" ? 1000000 : undefined}
                    step={type === "number" ? 1 : undefined}
                    onChange={(e) =>
                      setEditing({ ...editing, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
            </div>
            {isBook && (
              <p className="form-hint">
                Enter the total number of copies. Availability is calculated
                automatically. Leave the image URL blank to use a default cover.
              </p>
            )}
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => setEditing(null)}
                disabled={busy}
              >
                Cancel
              </button>
              <button className="button primary" disabled={busy}>
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal
          title={`Delete ${noun}?`}
          onClose={() => setDeleting(null)}
          busy={busy}
        >
          <p className="delete-description">
            Delete <strong>{deleting.title || deleting.full_name}</strong>? Only
            records without a loan history can be deleted.
          </p>
          <div className="modal-actions">
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => setDeleting(null)}
            >
              Cancel
            </button>
            <button className="button danger" disabled={busy} onClick={remove}>
              {busy ? "Deleting…" : "Confirm deletion"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
