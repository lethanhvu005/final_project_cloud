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
  ["title", "Tên sách", "text", 200, true, "Ví dụ: Dế Mèn phiêu lưu ký"],
  ["author", "Tác giả", "text", 150, true, "Ví dụ: Tô Hoài"],
  ["category", "Thể loại", "text", 100, false, "Ví dụ: Văn học Việt Nam"],
  ["isbn", "ISBN", "text", 20, false, "Ví dụ: 9786041000003"],
  ["quantity", "Tổng số lượng", "number", null, true, ""],
  [
    "cover_url",
    "Ảnh bìa (URL tùy chọn)",
    "text",
    500,
    false,
    "https://... hoặc chọn mẫu bìa bên dưới",
  ],
];

const readerFields = [
  ["full_name", "Họ và tên", "text", 150, true, "Ví dụ: Nguyễn Minh Anh"],
  ["email", "Email", "email", 150, false, "minhanh@example.com"],
  ["phone", "Số điện thoại", "tel", 20, false, "0901234567"],
];

export default function Catalog({ resource }) {
  const isBook = resource === "books",
    noun = isBook ? "sách" : "độc giả";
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
          ["title", "Tên sách"],
          ["author", "Tác giả"],
          ["category", "Thể loại"],
          ["isbn", "ISBN"],
          ["quantity", "Tổng số bản"],
          ["available_quantity", "Còn sẵn"],
        ]
      : [
          ["id", "ID"],
          ["full_name", "Họ tên"],
          ["email", "Email"],
          ["phone", "Điện thoại"],
        ];
    downloadCsv(
      `${resource}-trang-${page}.csv`,
      columns.map((c) => c[1]),
      rows.map((row) => columns.map((c) => row[c[0]])),
    );
    toast(`Đã xuất ${rows.length} bản ghi của trang hiện tại.`);
  }

  function edit(row = {}) {
    setEditing(
      Object.fromEntries(
        fields.map(([key]) => [key, row[key] ?? (key === "quantity" ? 1 : "")]),
      ),
    );
    if (row.id) setEditing((v) => ({ ...v, id: row.id }));
    setFormError("");
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setFormError("");
    const { id, ...body } = editing;
    if (isBook) {
      body.quantity = Number(body.quantity);
      if (!body.cover_url?.trim()) delete body.cover_url;
    }
    try {
      await api[id ? "put" : "post"](`/${resource}${id ? `/${id}` : ""}`, body);
      setEditing(null);
      toast(`Đã ${id ? "cập nhật" : "thêm"} ${noun}.`);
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
      toast(`Đã xóa ${noun}.`);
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
      Thêm {noun}
    </button>
  );

  return (
    <>
      {!isBook && (
        <PageHeading
          eyebrow="CỘNG ĐỒNG ĐỌC SÁCH"
          title="Quản lý độc giả"
          description="Kết nối độc giả và đồng hành cùng những hành trình đọc."
          action={addButton}
        />
      )}

      <section className={isBook ? "panel book-catalog" : "panel"}>
        <div className="catalog-toolbar">
          {isBook ? (
            <h1>Quản lý sách</h1>
          ) : (
            <div className="flex items-center gap-3">
              <span className="section-icon">
                <Users size={21} />
              </span>
              <h2>Danh sách độc giả</h2>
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
                aria-label="Chế độ hiển thị"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "table"}
                  aria-label="Bảng"
                  onClick={() => setViewMode("table")}
                  title="Chế độ bảng"
                >
                  <LayoutList size={15} />
                  <span>Bảng</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "grid"}
                  aria-label="Kệ sách"
                  onClick={() => setViewMode("grid")}
                  title="Chế độ kệ sách ảnh"
                >
                  <LayoutGrid size={15} />
                  <span>Kệ sách</span>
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
                    ? "Tên, tác giả, ISBN…"
                    : "Tên, email hoặc số điện thoại…"
                }
                aria-label={`Tìm kiếm ${noun}`}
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
                Thể loại
                <select
                  aria-label="Thể loại"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Tất cả thể loại</option>
                  {[
                    ...new Set([
                      ...(result.data?.categories || []),
                      ...(category ? [category] : []),
                    ]),
                  ].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Tình trạng
                <select
                  aria-label="Tình trạng"
                  value={availability}
                  onChange={(e) => {
                    setAvailability(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="ALL">Tất cả tình trạng</option>
                  <option value="AVAILABLE">Còn sách</option>
                  <option value="EMPTY">Hết sách</option>
                </select>
              </label>
            </>
          )}
          <label>
            Sắp xếp
            <select
              aria-label="Sắp xếp"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Mới nhất</option>
              <option value="name">Tên A–Z</option>
              {isBook && <option value="stock">Ít bản sẵn có nhất</option>}
            </select>
          </label>
          <label>
            Mỗi trang
            <select
              aria-label="Mỗi trang"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            >
              {[10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n} bản ghi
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
            Xóa bộ lọc
          </button>
          <button
            className="button secondary"
            disabled={result.loading || !!result.error || !rows.length}
            onClick={exportPage}
            aria-label="Xuất CSV trang này"
            title="Xuất CSV trang này"
          >
            <Download size={14} />
            <span>
              Xuất CSV<span className="csv-scope"> trang này</span>
            </span>
          </button>
        </div>

        {isBook && !result.loading && !result.error && result.data?.summary && (
          <p className="catalog-summary" role="status">
            <span>
              Kết quả lọc: <strong>{result.data.pagination.total}</strong> đầu
              sách
            </span>
            <span>
              <strong>{result.data.summary.total_copies}</strong> bản sách
            </span>
            <span>
              <strong>{result.data.summary.available_copies}</strong> bản còn
              sẵn
            </span>
            <span>
              <strong>
                {result.data.summary.total_copies -
                  result.data.summary.available_copies}
              </strong>{" "}
              bản đang mượn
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
                    aria-label={`Xem chi tiết ${row.title}`}
                    className="book-gallery-visual"
                    onClick={() => setPreviewBook(row)}
                  >
                    <BookCover book={row} index={index} size="lg" />
                    <span
                      className={`badge floating-badge ${row.available_quantity ? "green" : "gray"}`}
                    >
                      <i />
                      {row.available_quantity ? "Còn sách" : "Hết sách"}
                    </span>
                  </button>
                  <div className="book-gallery-body">
                    <span className="category-chip" title={row.category}>
                      {row.category || "Chưa phân loại"}
                    </span>
                    <h3 title={row.title}>{row.title}</h3>
                    <p className="book-gallery-author" title={row.author}>
                      {row.author}
                    </p>
                    <div className="book-gallery-meta">
                      <span>
                        Còn <strong>{row.available_quantity}</strong> /{" "}
                        {row.quantity} bản
                      </span>
                      <span className="isbn">{row.isbn || "Chưa có ISBN"}</span>
                    </div>
                    <div className="book-gallery-actions">
                      <button
                        type="button"
                        className="button secondary sm"
                        aria-label={`Sửa ${row.title}`}
                        onClick={() => edit(row)}
                      >
                        <Pencil size={14} /> Sửa
                      </button>
                      <button
                        type="button"
                        className="icon-button danger-icon"
                        aria-label={`Xóa ${row.title}`}
                        title="Xóa"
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
                          "TÊN SÁCH",
                          "THỂ LOẠI",
                          "ISBN",
                          "SỐ LƯỢNG",
                          "TRẠNG THÁI",
                          "THAO TÁC",
                        ]
                      : ["ĐỘC GIẢ", "EMAIL", "SỐ ĐIỆN THOẠI", "THAO TÁC"]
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
                                title="Xem chi tiết bìa sách"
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
                              {row.category || "Chưa phân loại"}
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
                            <small>bản sẵn có</small>
                          </td>
                          <td>
                            <span
                              className={`badge ${row.available_quantity ? "green" : "gray"}`}
                            >
                              <i />
                              {row.available_quantity ? "Còn sách" : "Hết sách"}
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
                                  Mã độc giả #{String(row.id).padStart(4, "0")}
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
                            aria-label={`Sửa ${row.title || row.full_name}`}
                            title="Chỉnh sửa"
                            onClick={() => edit(row)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="icon-button danger-icon"
                            aria-label={`Xóa ${row.title || row.full_name}`}
                            title="Xóa"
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
          ? "Nhấn vào ảnh bìa sách để xem chi tiết. Hệ thống tự động tạo bìa minh họa nếu chưa nhập URL ảnh riêng."
          : "Độc giả đã có lịch sử mượn sẽ được giữ lại để bảo toàn dữ liệu."}
      </p>

      {previewBook && (
        <Modal title="Chi tiết đầu sách" onClose={() => setPreviewBook(null)}>
          <div className="book-detail-modal">
            <div className="book-detail-cover">
              <BookCover book={previewBook} size="xl" />
            </div>
            <div className="book-detail-info">
              <span className="category-chip">
                {previewBook.category || "Chưa phân loại"}
              </span>
              <h3>{previewBook.title}</h3>
              <p className="book-detail-author">
                Tác giả: {previewBook.author}
              </p>
              {previewBook.description && (
                <p className="synopsis">{previewBook.description}</p>
              )}
              <div className="book-detail-stats">
                <div>
                  <small>Mã ISBN</small>
                  <strong>{previewBook.isbn || "Chưa cập nhật"}</strong>
                </div>
                <div>
                  <small>Tồn kho hiện tại</small>
                  <strong>
                    {previewBook.available_quantity} / {previewBook.quantity}{" "}
                    bản sẵn có
                  </strong>
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setPreviewBook(null)}
                >
                  Đóng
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
                  <Pencil size={15} /> Chỉnh sửa sách
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {editing && (
        <Modal
          title={`${editing.id ? "Chỉnh sửa" : "Thêm"} ${noun}`}
          onClose={() => setEditing(null)}
          busy={busy}
        >
          <form onSubmit={save}>
            {isBook && (
              <div className="book-form-preview">
                <BookCover book={editing} size="lg" />
                <div>
                  <span className="preview-badge">
                    <ImageIcon size={13} /> Xem trước bìa sách trực tiếp
                  </span>
                  <strong>{editing.title || "Tên tác phẩm mới"}</strong>
                  <p>
                    {editing.author || "Tên tác giả"} ·{" "}
                    {editing.category || "Thể loại"}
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
                Chỉ nhập tổng số bản; hệ thống tự tính số bản còn sẵn. Nếu để
                trống URL ảnh bìa, hệ thống tự động tạo bìa sách minh họa theo
                tên và thể loại.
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
                Hủy
              </button>
              <button className="button primary" disabled={busy}>
                {busy ? "Đang lưu…" : "Lưu thông tin"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal
          title={`Xóa ${noun}?`}
          onClose={() => setDeleting(null)}
          busy={busy}
        >
          <p className="delete-description">
            Bạn muốn xóa <strong>{deleting.title || deleting.full_name}</strong>
            ? Chỉ có thể xóa bản ghi chưa có lịch sử mượn.
          </p>
          <div className="modal-actions">
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => setDeleting(null)}
            >
              Giữ lại
            </button>
            <button className="button danger" disabled={busy} onClick={remove}>
              {busy ? "Đang xóa…" : "Xác nhận xóa"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
