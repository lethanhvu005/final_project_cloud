import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  ChevronRight,
  LayoutDashboard,
  Menu,
  Repeat2,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
const links = [
  ["/", "Tổng quan", LayoutDashboard],
  ["/books", "Quản lý sách", BookOpen],
  ["/readers", "Độc giả", Users],
  ["/borrows", "Mượn & trả sách", Repeat2],
];
export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const name =
    links.find(([path]) => path === location.pathname)?.[1] ||
    "Trang không tồn tại";
  return (
    <div className="app-shell">
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Đóng menu"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <NavLink to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-icon">
            <BookOpenCheck size={25} />
          </span>
          <span>
            thư viện<span className="brand-subtitle">LIBRARY MANAGEMENT</span>
          </span>
        </NavLink>
        <button
          className="mobile-close icon-button"
          onClick={() => setOpen(false)}
          aria-label="Đóng menu"
        >
          <X />
        </button>
        <p className="nav-label">KHÔNG GIAN QUẢN LÝ</p>
        <nav>
          {links.map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} />
              <span>{label}</span>
              {path === "/" && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-note">
          <div className="note-icon">
            <BookOpen size={24} />
          </div>
          <h3>
            Mỗi cuốn sách,
            <br />
            một chân trời mới.
          </h3>
          <p>
            Kết nối tri thức, nuôi dưỡng
            <br />
            thói quen đọc mỗi ngày.
          </p>
          <NavLink to="/books" onClick={() => setOpen(false)}>
            Khám phá kho sách <ArrowUpRight size={16} />
          </NavLink>
        </div>
        <div className="sidebar-footer">
          <span className="avatar">TV</span>
          <div>
            <strong>Không gian thủ thư</strong>
            <small>Quản lý thư viện</small>
          </div>
          <span className="online-dot" />
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="mobile-menu icon-button"
              aria-label="Mở menu"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <span className="breadcrumb-root">Không gian làm việc</span>
            <ChevronRight size={14} className="text-slate-400" />
            <strong>{name}</strong>
          </div>
          <div className="header-date">
            <CalendarDays size={17} />
            <span>
              {new Intl.DateTimeFormat("vi-VN", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "Asia/Ho_Chi_Minh",
              }).format(new Date())}
            </span>
          </div>
        </header>
        <main>
          <Outlet />
        </main>
        <footer className="main-footer">
          <span>Thư viện · Không gian kết nối tri thức</span>
          <span>Library Management System</span>
        </footer>
      </div>
    </div>
  );
}
