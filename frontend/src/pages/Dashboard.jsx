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
import BookCover from "../components/BookCover";
import { PageHeading, State, Status, formatDate } from "../components/UI";

export default function Dashboard() {
  const { data, loading, error, reload } = useApi("/dashboard/stats");
  const stats = data?.data;
  const featured = stats?.featured_books || [];

  return (
    <>
      <PageHeading
        eyebrow="KHÔNG GIAN TRI THỨC"
        title="Tổng quan thư viện"
        description="Mọi hoạt động thư viện, kệ sách trực quan và lưu thông trong một góc nhìn."
        action={
          <Link className="button primary" to="/borrows?new=1">
            <Plus size={18} />
            Tạo phiếu mượn
          </Link>
        }
      />
      <State loading={loading} error={error} retry={reload} />
      {!loading && !error && stats && (
        <>
          <div className="welcome-banner">
            <div className="banner-content">
              <span className="banner-label">
                <span /> SẴN SÀNG CHO MỘT NGÀY MỚI
              </span>
              <h2>
                Tri thức được sẻ chia.
                <br />
                Giá trị được nhân lên.
              </h2>
              <p>
                Cùng quản lý, trực quan hóa bìa sách và lan tỏa những tác phẩm
                hay đến cộng đồng đọc giả.
              </p>
              <div className="banner-actions">
                <Link to="/books" className="banner-cta">
                  Khám phá kho sách <ArrowRight size={17} />
                </Link>
                <span className="banner-pill">
                  <Sparkles size={14} /> {stats.available_copies} bản sẵn sàng
                </span>
              </div>
            </div>
            <div className="book-art" aria-hidden="true">
              <div className="art-circle" />
              <div className="hero-cover hero-cover-1">
                <img src="/covers/hoa-vang.svg" alt="" />
              </div>
              <div className="hero-cover hero-cover-2">
                <img src="/covers/nha-gia-kim.svg" alt="" />
              </div>
              <div className="hero-cover hero-cover-3">
                <img src="/covers/clean-code.svg" alt="" />
              </div>
              <div className="art-star">✦</div>
              <div className="book-shadow" />
            </div>
          </div>

          <div className="stats-grid">
            {[
              [
                Library,
                "Đầu sách",
                stats.total_books,
                `${stats.total_copies} bản sách trong thư viện`,
                "blue",
              ],
              [
                Users,
                "Độc giả",
                stats.total_readers,
                "Cộng đồng yêu đọc sách",
                "violet",
              ],
              [
                Repeat2,
                "Đang mượn",
                stats.active_borrows,
                "Phiếu mượn chưa hoàn trả",
                "cyan",
              ],
              [
                CircleAlert,
                "Quá hạn",
                stats.overdue_borrows,
                "Cần theo dõi và nhắc trả",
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
                <strong>{value.toLocaleString("vi-VN")}</strong>
                <p>{caption}</p>
              </div>
            ))}
          </div>

          {featured.length > 0 && (
            <section className="panel featured-shelf">
              <div className="panel-heading">
                <div>
                  <h2>Kệ sách nổi bật</h2>
                  <p>Những tác phẩm tiêu biểu đang sẵn có tại thư viện</p>
                </div>
                <Link to="/books" className="text-link">
                  Mở toàn bộ kho sách <ArrowRight size={15} />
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
                        {book.category || "Chưa phân loại"}
                      </span>
                      <strong>{book.title}</strong>
                      <small>{book.author}</small>
                      <span
                        className={`badge ${book.available_quantity ? "green" : "gray"}`}
                      >
                        <i />
                        {book.available_quantity
                          ? `Còn ${book.available_quantity}/${book.quantity} bản`
                          : "Hết sách"}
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
                  <h2>Hoạt động mượn gần đây</h2>
                  <p>Theo dõi những lượt mượn mới nhất kèm bìa sách</p>
                </div>
                <Link to="/borrows" className="text-link">
                  Xem tất cả <ArrowRight size={15} />
                </Link>
              </div>
              {stats.recent_borrows.length ? (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>SÁCH / ĐỘC GIẢ</th>
                        <th>HẠN TRẢ</th>
                        <th>TRẠNG THÁI</th>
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
                  <h2>Góc nhìn kho sách</h2>
                  <p>Phân bố theo thể loại</p>
                </div>
                <BookOpen size={20} className="text-slate-400" />
              </div>
              <div className="category-list">
                {stats.categories.length ? (
                  stats.categories.map((cat, i) => (
                    <div key={cat.name}>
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
                          {cat.name}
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
                  <p className="text-slate-500">Thêm sách để xem phân bố.</p>
                )}
              </div>
              <div className="availability">
                <span className="availability-icon">
                  <BookOpen size={21} />
                </span>
                <div>
                  <strong>{stats.available_copies} bản sách sẵn sàng</strong>
                  <p>Cho những hành trình đọc tiếp theo</p>
                </div>
              </div>
            </section>
          </div>

          <div className={`notice ${stats.overdue_borrows ? "warning" : ""}`}>
            <CircleAlert size={20} />
            <div>
              <strong>
                {stats.overdue_borrows
                  ? `Có ${stats.overdue_borrows} phiếu mượn đã quá hạn`
                  : "Mọi phiếu mượn đều trong tầm kiểm soát"}
              </strong>
              <p>
                {stats.overdue_borrows
                  ? "Kiểm tra danh sách để liên hệ độc giả và thu hồi sách."
                  : "Chưa có phiếu quá hạn. Tiếp tục theo dõi các lượt mượn mới nhé."}
              </p>
            </div>
            <Link to="/borrows?status=OVERDUE">
              Xem phiếu mượn <ArrowRight size={16} />
            </Link>
          </div>
        </>
      )}
    </>
  );
}
