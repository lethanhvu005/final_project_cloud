import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CircleAlert,
  Library,
  Plus,
  Repeat2,
  Sparkles,
  Users,
} from "lucide-react";
import { useApi } from "../hooks/useApi";
import { categoryLabel, countLabel } from "../services/catalogText";
import BookCover from "../components/BookCover";
import { PageHeading, State, Status, formatDate } from "../components/UI";

export default function Dashboard() {
  const { data, loading, error, reload } = useApi("/dashboard/stats");
  const stats = data?.data;
  const featured = stats?.featured_books || [];

  return (
    <>
      <PageHeading
        eyebrow="DASHBOARD"
        title="Library overview"
        description="Track books, readers and loans that need attention."
        action={
          <Link className="button primary" to="/borrows?new=1">
            <Plus size={18} />
            New loan
          </Link>
        }
      />
      <State loading={loading} error={error} retry={reload} />
      {!loading && !error && stats && (
        <>
          <div className="welcome-banner">
            <div className="banner-content">
              <span className="banner-label">
                <span /> ON THE SHELF TODAY
              </span>
              <h2>
                {countLabel(stats.available_copies, "copy", "copies")}
                <br />
                available to borrow
              </h2>
              <p>
                {countLabel(stats.total_books, "title")} in the catalog.{" "}
                {countLabel(stats.active_borrows, "copy", "copies")} on loan.
              </p>
              <div className="banner-actions">
                <Link to="/books" className="banner-cta">
                  Browse the catalog <ArrowRight size={17} />
                </Link>
                <span className="banner-pill">
                  <Sparkles size={14} />{" "}
                  {countLabel(stats.total_copies, "copy", "copies")} in total
                </span>
              </div>
            </div>
            <div className="book-art" aria-hidden="true">
              <div className="art-circle" />
              {featured.slice(0, 3).map((book, i) => (
                <div key={book.id} className={`hero-cover hero-cover-${i + 1}`}>
                  <BookCover book={book} />
                </div>
              ))}
              <div className="art-star">✦</div>
              <div className="book-shadow" />
            </div>
          </div>

          <div className="stats-grid">
            {[
              [
                Library,
                "Book titles",
                stats.total_books,
                `${countLabel(stats.total_copies, "copy", "copies")} in the collection`,
                "blue",
              ],
              [
                Users,
                "Readers",
                stats.total_readers,
                "Registered readers",
                "violet",
              ],
              [
                Repeat2,
                "On loan",
                stats.active_borrows,
                "Includes overdue loans",
                "cyan",
              ],
              [
                CircleAlert,
                "Overdue",
                stats.overdue_borrows,
                "Past the due date",
                "orange",
              ],
            ].map(([Icon, label, value, caption, color]) => (
              <div className="stat-card" key={label}>
                <div className="stat-top">
                  <span>{label}</span>
                  <span className={`stat-icon ${color}`}>
                    <Icon size={20} />
                  </span>
                </div>
                <strong>{value.toLocaleString("en-US")}</strong>
                <p>{caption}</p>
              </div>
            ))}
          </div>

          {featured.length > 0 && (
            <section className="panel featured-shelf">
              <div className="panel-heading">
                <div>
                  <h2>Featured books</h2>
                  <p>Available to borrow now</p>
                </div>
                <Link to="/books" className="text-link">
                  View catalog <ArrowRight size={15} />
                </Link>
              </div>
              <div className="featured-books-strip">
                {featured.map((book, idx) => (
                  <Link
                    to="/books"
                    className="featured-book-item"
                    key={book.id}
                  >
                    <BookCover book={book} index={idx} size="lg" />
                    <div className="featured-book-meta">
                      <span className="category-chip">
                        {categoryLabel(book.category)}
                      </span>
                      <strong>{book.title}</strong>
                      <small>{book.author}</small>
                      <span
                        className={`badge ${book.available_quantity ? "green" : "gray"}`}
                      >
                        <i />
                        {book.available_quantity
                          ? `${book.available_quantity} of ${book.quantity} available`
                          : "Unavailable"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent loans</h2>
                  <p>The five most recent checkouts</p>
                </div>
                <Link to="/borrows" className="text-link">
                  View all <ArrowRight size={15} />
                </Link>
              </div>
              {stats.recent_borrows.length ? (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>BOOK / READER</th>
                        <th>DUE DATE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recent_borrows.map((row, idx) => (
                        <tr key={row.id}>
                          <td>
                            <div className="book-cell">
                              <BookCover book={row} index={idx} size="sm" />
                              <div>
                                <strong>{row.book_title}</strong>
                                <small>{row.reader_name}</small>
                              </div>
                            </div>
                          </td>
                          <td>{formatDate(row.due_date)}</td>
                          <td>
                            <Status value={row.display_status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <State empty />
              )}
            </section>

            <section className="panel categories">
              <div className="panel-heading">
                <div>
                  <h2>Top categories</h2>
                  <p>Number of titles in each category</p>
                </div>
                <BookOpen size={20} className="text-slate-400" />
              </div>
              <div className="category-list">
                {stats.categories.length ? (
                  stats.categories.map((cat, i) => (
                    <div key={categoryLabel(cat.name)}>
                      <div className="category-label">
                        <span>
                          <i
                            style={{
                              background: [
                                "#3974e8",
                                "#40b8aa",
                                "#9e88d8",
                                "#f0b058",
                                "#8ba0b7",
                              ][i],
                            }}
                          />
                          {categoryLabel(cat.name)}
                        </span>
                        <b>{cat.count}</b>
                      </div>
                      <div className="progress-track">
                        <div
                          style={{
                            width: `${(cat.count / Math.max(stats.total_books, 1)) * 100}%`,
                            background: [
                              "#3974e8",
                              "#40b8aa",
                              "#9e88d8",
                              "#f0b058",
                              "#8ba0b7",
                            ][i],
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500">
                    Add books to see the breakdown.
                  </p>
                )}
              </div>
              <div className="availability">
                <span className="availability-icon">
                  <BookOpen size={21} />
                </span>
                <div>
                  <strong>
                    {countLabel(stats.available_copies, "copy", "copies")}{" "}
                    available
                  </strong>
                  <p>Ready to check out</p>
                </div>
              </div>
            </section>
          </div>

          <div className={`notice ${stats.overdue_borrows ? "warning" : ""}`}>
            <CircleAlert size={20} />
            <div>
              <strong>
                {stats.overdue_borrows
                  ? countLabel(stats.overdue_borrows, "overdue loan")
                  : "No overdue loans"}
              </strong>
              <p>
                {stats.overdue_borrows
                  ? "Review overdue loans and contact readers about returns."
                  : "All active loans are within their due dates."}
              </p>
            </div>
            <Link to="/borrows?status=OVERDUE">
              View overdue loans <ArrowRight size={16} />
            </Link>
          </div>
        </>
      )}
    </>
  );
}
