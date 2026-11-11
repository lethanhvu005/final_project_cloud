import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, Plus, Search } from "lucide-react";
import { api, errorMessage } from "../services/api";
import { useApi, useDebounce } from "../hooks/useApi";
import BookCover from "../components/BookCover";
import {
  Modal,
  PageHeading,
  Pagination,
  State,
  Status,
  formatDate,
  today,
  useToast,
} from "../components/UI";
import RecordPicker from "../components/RecordPicker";

export default function Borrows() {
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1),
    [search, setSearch] = useState("");
  const status = ["ALL", "BORROWED", "RETURNED", "OVERDUE"].includes(
    params.get("status"),
  )
    ? params.get("status")
    : "ALL";
  const [creating, setCreating] = useState(params.get("new") === "1"),
    [returning, setReturning] = useState(null),
    [book, setBook] = useState(null),
    [reader, setReader] = useState(null),
    [borrowDate, setBorrowDate] = useState(today()),
    [dueDate, setDueDate] = useState(""),
    [returnDate, setReturnDate] = useState(today()),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const q = useDebounce(search),
    result = useApi("/borrows", { q, status, page, limit: 10 }),
    toast = useToast(),
    rows = result.data?.data || [];

  function close() {
    setCreating(false);
    setReturning(null);
    setError("");
    if (params.has("new")) {
      const next = new URLSearchParams(params);
      next.delete("new");
      setParams(next, { replace: true });
    }
  }

  function openCreate() {
    setBook(null);
    setReader(null);
    setBorrowDate(today());
    setDueDate("");
    setError("");
    setCreating(true);
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!book || !reader) {
      setError("Vui lòng chọn sách và độc giả.");
      return;
    }
    setBusy(true);
    try {
      await api.post("/borrows", {
        book_id: book.id,
        reader_id: reader.id,
        borrow_date: borrowDate,
        due_date: dueDate,
      });
      close();
      toast("Đã tạo phiếu mượn và cập nhật kho sách.");
      result.reload();
    } catch (e) {
      setError(errorMessage(e));
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function returnBook(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.patch(`/borrows/${returning.id}/return`, {
        return_date: returnDate,
      });
      close();
      toast("Đã ghi nhận trả sách.");
      result.reload();
    } catch (e) {
      setError(errorMessage(e));
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="LƯU THÔNG THƯ VIỆN"
        title="Mượn & trả sách"
        description="Theo dõi mỗi lượt mượn trực quan với ảnh bìa sách, để tri thức luôn tiếp nối hành trình."
        action={
          <button className="button primary" onClick={openCreate}>
            <Plus size={18} />
            Tạo phiếu mượn
          </button>
        }
      />
      <section className="panel">
        <div className="catalog-toolbar">
          <div className="tabs">
            {[
              ["ALL", "Tất cả"],
              ["BORROWED", "Đang mượn"],
              ["OVERDUE", "Quá hạn"],
              ["RETURNED", "Đã trả"],
            ].map(([value, label]) => (
              <button
                className={status === value ? "selected" : ""}
                key={value}
                onClick={() => {
                  setParams(value === "ALL" ? {} : { status: value });
                  setPage(1);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="search-box">
            <Search size={18} />
            <input
              aria-label="Tìm phiếu mượn"
              placeholder="Tìm sách hoặc độc giả…"
              value={search}
              maxLength={200}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
        <State
          loading={result.loading}
          error={result.error}
          empty={!rows.length}
          retry={result.reload}
        />
        {!result.loading && !result.error && !!rows.length && (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "MÃ PHIẾU",
                    "SÁCH / ĐỘC GIẢ",
                    "NGÀY MƯỢN",
                    "HẠN TRẢ",
                    "NGÀY TRẢ",
                    "TRẠNG THÁI",
                    "THAO TÁC",
                  ].map((s) => (
                    <th key={s}>{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="record-id">
                      #{String(row.id).padStart(4, "0")}
                    </td>
                    <td>
                      <div className="book-cell">
                        <BookCover book={row} index={idx} size="sm" />
                        <div>
                          <strong>{row.book_title}</strong>
                          <small>{row.reader_name}</small>
                        </div>
                      </div>
                    </td>
                    <td>{formatDate(row.borrow_date)}</td>
                    <td
                      className={
                        row.display_status === "OVERDUE" ? "overdue-date" : ""
                      }
                    >
                      {formatDate(row.due_date)}
                    </td>
                    <td>{formatDate(row.return_date)}</td>
                    <td>
                      <Status value={row.display_status} />
                    </td>
                    <td>
                      {row.status === "BORROWED" ? (
                        <button
                          className="return-button"
                          onClick={() => {
                            setReturning(row);
                            setReturnDate(today());
                            setError("");
                          }}
                        >
                          <Check size={15} />
                          Trả sách
                        </button>
                      ) : (
                        <span className="text-slate-400 text-xs">Hoàn tất</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!result.loading && !result.error && (
          <Pagination value={result.data?.pagination} onChange={setPage} />
        )}
      </section>
      <p className="page-tip">
        Mỗi phiếu mượn tương ứng một bản sách. Phiếu quá hạn được xác định tự
        động theo ngày tại Việt Nam.
      </p>
      {creating && (
        <Modal title="Tạo phiếu mượn" onClose={close} busy={busy}>
          <form onSubmit={submit}>
            <div className="form-grid">
              <RecordPicker
                resource="books"
                label="Sách"
                value={book}
                onChange={setBook}
              />
              <RecordPicker
                resource="readers"
                label="Độc giả"
                value={reader}
                onChange={setReader}
              />
              <label>
                Ngày mượn <span className="required">*</span>
                <input
                  type="date"
                  required
                  value={borrowDate}
                  max={today()}
                  onChange={(e) => setBorrowDate(e.target.value)}
                />
              </label>
              <label>
                Hạn trả <span className="required">*</span>
                <input
                  type="date"
                  required
                  value={dueDate}
                  min={borrowDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </label>
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button secondary"
                disabled={busy}
                onClick={close}
              >
                Hủy
              </button>
              <button className="button primary" disabled={busy}>
                {busy ? "Đang tạo…" : "Xác nhận mượn"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {returning && (
        <Modal title="Ghi nhận trả sách" onClose={close} busy={busy}>
          <form onSubmit={returnBook}>
            <div className="return-summary">
              <div className="book-cell">
                <BookCover book={returning} size="md" />
                <div>
                  <strong>{returning.book_title}</strong>
                  <p>Độc giả: {returning.reader_name}</p>
                  <p>Hạn trả: {formatDate(returning.due_date)}</p>
                </div>
              </div>
            </div>
            <label>
              Ngày trả thực tế
              <input
                type="date"
                required
                min={returning.borrow_date}
                max={today()}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
              />
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button secondary"
                disabled={busy}
                onClick={close}
              >
                Hủy
              </button>
              <button className="button primary" disabled={busy}>
                {busy ? "Đang lưu…" : "Xác nhận trả sách"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
