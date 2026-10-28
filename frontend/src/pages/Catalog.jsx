import { useState } from "react";
import { BookOpen, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { useApi, useDebounce } from "../hooks/useApi";
import {
  Modal,
  PageHeading,
  Pagination,
  State,
  useToast,
} from "../components/UI";
const bookFields = [
  ["title", "Tên sách", "text", 200, true],
  ["author", "Tác giả", "text", 150, true],
  ["category", "Thể loại", "text", 100],
  ["isbn", "ISBN", "text", 20],
  ["quantity", "Tổng số lượng", "number", null, true],
];
const readerFields = [
  ["full_name", "Họ và tên", "text", 150, true],
  ["email", "Email", "email", 150],
  ["phone", "Số điện thoại", "tel", 20],
];
export default function Catalog({ resource }) {
  const isBook = resource === "books",
    noun = isBook ? "sách" : "độc giả";
  const [search, setSearch] = useState(""),
    [page, setPage] = useState(1),
    [editing, setEditing] = useState(null),
    [deleting, setDeleting] = useState(null),
    [busy, setBusy] = useState(false),
    [formError, setFormError] = useState("");
  const q = useDebounce(search);
  const result = useApi(`/${resource}`, { q, page, limit: 10 });
  const toast = useToast();
  const rows = result.data?.data || [];
  const fields = isBook ? bookFields : readerFields;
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
    if (isBook) body.quantity = Number(body.quantity);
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
  const Icon = isBook ? BookOpen : Users;
  return (
    <>
      <PageHeading
        eyebrow={isBook ? "KHO TRI THỨC" : "CỘNG ĐỒNG ĐỌC SÁCH"}
        title={isBook ? "Quản lý sách" : "Quản lý độc giả"}
        description={
          isBook
            ? "Chăm sóc từng đầu sách, kết nối từng trang tri thức."
            : "Kết nối độc giả và đồng hành cùng những hành trình đọc."
        }
        action={
          <button className="button primary" onClick={() => edit()}>
            <Plus size={18} />
            Thêm {noun}
          </button>
        }
      />
      <section className="panel">
        <div className="catalog-toolbar">
          <div className="flex items-center gap-3">
            <span className="section-icon">
              <Icon size={21} />
            </span>
            <h2>{isBook ? "Danh mục sách" : "Danh sách độc giả"}</h2>
            <span className="count-label">
              {result.data?.pagination?.total ?? "—"}
            </span>
          </div>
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
                  ? "Tên sách, tác giả hoặc ISBN…"
                  : "Tên, email hoặc số điện thoại…"
              }
              aria-label={`Tìm kiếm ${noun}`}
              maxLength={200}
            />
          </label>
        </div>
        <State
          loading={result.loading}
          error={result.error}
          empty={!rows.length}
          retry={result.reload}
        />
        {!result.loading && !result.error && rows.length > 0 && (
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
                            <span className={`book-cover cover-${index % 4}`}>
                              <BookOpen size={21} />
                            </span>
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
        )}
        {!result.error && !result.loading && (
          <Pagination value={result.data?.pagination} onChange={setPage} />
        )}
      </section>
      <p className="page-tip">
        {isBook
          ? "Số bản sẵn có được cập nhật tự động theo hoạt động mượn và trả."
          : "Độc giả đã có lịch sử mượn sẽ được giữ lại để bảo toàn dữ liệu."}
      </p>
      {editing && (
        <Modal
          title={`${editing.id ? "Chỉnh sửa" : "Thêm"} ${noun}`}
          onClose={() => setEditing(null)}
          busy={busy}
        >
          <form onSubmit={save}>
            <div className="form-grid">
              {fields.map(([key, label, type, max, required]) => (
                <label
                  className={
                    key === "title" || key === "full_name" ? "full-width" : ""
                  }
                  key={key}
                >
                  {label}
                  {required && <span className="required"> *</span>}
                  <input
                    autoFocus={key === fields[0][0]}
                    type={type}
                    value={editing[key]}
                    required={required}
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
                Chỉ nhập tổng số bản. Hệ thống tự tính số bản còn sẵn sau khi
                trừ các bản đang mượn.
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
