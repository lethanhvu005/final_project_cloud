import { useState } from "react";
import { Search } from "lucide-react";
import { useApi, useDebounce } from "../hooks/useApi";
import BookCover from "./BookCover";

export default function RecordPicker({ resource, label, value, onChange }) {
  const [search, setSearch] = useState("");
  const q = useDebounce(search);
  const { data, loading, error } = useApi(`/${resource}`, { q, limit: 20 });
  const rows = data?.data || [];
  const isBook = resource === "books";

  return (
    <div className="record-picker">
      <label>
        {label}
        <span className="required"> *</span>
        <div className="search-box">
          <Search size={16} />
          <input
            aria-label={`Search ${resource}`}
            placeholder={`Search ${resource}…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            maxLength={200}
          />
        </div>
      </label>
      {value && (
        <div className="selected-record">
          <div className="picker-row">
            {isBook && <BookCover book={value} size="xs" />}
            <div>
              Selected: <strong>{value.title || value.full_name}</strong>
            </div>
          </div>
          <button type="button" onClick={() => onChange(null)}>
            Change
          </button>
        </div>
      )}
      {loading ? (
        <p className="form-hint">Searching…</p>
      ) : error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : (
        <div className="picker-options">
          {rows.map((row, idx) => (
            <button
              type="button"
              key={row.id}
              className={value?.id === row.id ? "selected" : ""}
              disabled={isBook && !row.available_quantity}
              onClick={() => onChange(row)}
            >
              <div className="picker-row">
                {isBook && <BookCover book={row} index={idx} size="xs" />}
                <div>
                  <strong>{row.title || row.full_name}</strong>
                  <span>
                    {isBook
                      ? `${row.author} · ${row.available_quantity} available`
                      : row.email || `Reader #${row.id}`}
                  </span>
                </div>
              </div>
            </button>
          ))}
          {!rows.length && (
            <p>No matching {resource}. Try a different search.</p>
          )}
        </div>
      )}
      <p className="form-hint">
        Showing up to 20 results. Type to search all {resource}.
      </p>
    </div>
  );
}
