import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CircleAlert,
  Library,
  Plus,
  Repeat2,
  Users,
} from "lucide-react";
import { useApi } from "../hooks/useApi";
import { PageHeading, State, Status, formatDate } from "../components/UI";
export default function Dashboard() {
  const { data, loading, error, reload } = useApi("/dashboard/stats");
  const stats = data?.data;
  return (
    <>
      <PageHeading
        eyebrow="KHÔNG GIAN TRI THỨC"
        title="Tổng quan thư viện"
        description="Mọi hoạt động thư viện, trong một góc nhìn."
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
            <div>
              <span className="banner-label">
                <span /> SẴN SÀNG CHO MỘT NGÀY MỚI
              </span>
              <h2>
                Tri thức được sẻ chia.
                <br />
                Giá trị được nhân lên.
              </h2>
              <p>Cùng quản lý và lan tỏa những cuốn sách hay.</p>
              <Link to="/books">
                Khám phá kho sách <ArrowRight size={17} />
              </Link>
            </div>
            <div className="book-art" aria-hidden="true">
              <div className="art-circle" />
              <div className="book book-one">
                <span>
                  THE
                  <br />
                  ART OF
                  <br />
                  <b>READING</b>
                </span>
                <i />
              </div>
              <div className="book book-two">
                <span>MỞ MỘT CUỐN SÁCH</span>
                <b>
                  Mở ra
                  <br />
                  thế giới.
                </b>
                <i />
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
          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Hoạt động mượn gần đây</h2>
                  <p>Theo dõi những lượt mượn mới nhất</p>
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
                      {stats.recent_borrows.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <strong>{row.book_title}</strong>
                            <small>{row.reader_name}</small>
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
