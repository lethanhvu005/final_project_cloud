import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  X,
} from "lucide-react";
const ToastContext = createContext(null);
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <ToastContext.Provider
      value={(message, type = "success") => setToast({ message, type })}
    >
      {children}
      {toast && (
        <div
          role="status"
          className={`toast ${toast.type === "error" ? "toast-error" : ""}`}
        >
          {toast.type === "error" ? (
            <AlertCircle size={21} />
          ) : (
            <CheckCircle2 size={21} />
          )}
          <span>{toast.message}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <X size={18} />
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);
export function Modal({ title, children, onClose, busy = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    ref.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onClose();
      }}
    >
      <div className="modal-head">
        <div>
          <p className="eyebrow">LIBRARY MANAGEMENT</p>
          <h2 id="modal-title">{title}</h2>
        </div>
        <button
          className="icon-button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close"
        >
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function State({ loading, error, empty, retry }) {
  if (loading)
    return (
      <div className="state" role="status">
        <LoaderCircle className="animate-spin text-blue-600" size={30} />
        <p>Loading…</p>
      </div>
    );
  if (error)
    return (
      <div className="state">
        <AlertCircle className="text-red-500" size={30} />
        <h3>Could not load data</h3>
        <p role="alert">{error}</p>
        <button className="button secondary" onClick={retry}>
          Try again
        </button>
      </div>
    );
  if (empty)
    return (
      <div className="state">
        <BookOpen size={34} className="text-slate-400" />
        <h3>No results found</h3>
        <p>Try a different search or add a new record.</p>
      </div>
    );
  return null;
}
export function Pagination({ value, onChange }) {
  if (!value) return null;
  const { page, limit, total, pages } = value;
  return (
    <div className="pagination">
      <span>
        {total
          ? `${(page - 1) * limit + 1}–${Math.min(page * limit, total)}`
          : "0"}{" "}
        of {total} {total === 1 ? "record" : "records"}
      </span>
      <div className="flex items-center gap-3">
        <button
          className="icon-button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={17} />
        </button>
        <span>
          Page {page} of {Math.max(1, pages)}
        </span>
        <button
          className="icon-button"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}
const statusMap = {
  BORROWED: ["On loan", "blue"],
  RETURNED: ["Returned", "green"],
  OVERDUE: ["Overdue", "orange"],
};
export function Status({ value }) {
  const [label, color] = statusMap[value] || ["Unknown", "gray"];
  return (
    <span className={`badge ${color}`}>
      <i />
      {label}
    </span>
  );
}
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});
export const formatDate = (value) =>
  value ? dateFormatter.format(new Date(value)) : "—";
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="description">{description}</p>
      </div>
      {action}
    </div>
  );
}
