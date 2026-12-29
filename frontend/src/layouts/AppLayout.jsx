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
  ["/", "Dashboard", LayoutDashboard],
  ["/books", "Book catalog", BookOpen],
  ["/readers", "Readers", Users],
  ["/borrows", "Loans & returns", Repeat2],
];
export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const name =
    links.find(([path]) => path === location.pathname)?.[1] || "Page not found";
  return (
    <div className="app-shell">
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <NavLink to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-icon">
            <BookOpenCheck size={25} />
          </span>
          <span>
            Library<span className="brand-subtitle">LIBRARY MANAGEMENT</span>
          </span>
        </NavLink>
        <button
          className="mobile-close icon-button"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <X />
        </button>
        <p className="nav-label">MANAGEMENT</p>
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
            Every book opens
            <br />a new world.
          </h3>
          <p>
            Share what you learn.
            <br />
            Make time to read every day.
          </p>
          <NavLink to="/books" onClick={() => setOpen(false)}>
            Browse the catalog <ArrowUpRight size={16} />
          </NavLink>
        </div>
        <div className="sidebar-footer">
          <span className="avatar">LB</span>
          <div>
            <strong>Librarian</strong>
            <small>Library staff</small>
          </div>
          <span className="online-dot" />
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="mobile-menu icon-button"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <span className="breadcrumb-root">Workspace</span>
            <ChevronRight size={14} className="text-slate-400" />
            <strong>{name}</strong>
          </div>
          <div className="header-date">
            <CalendarDays size={17} />
            <span>
              {new Intl.DateTimeFormat("en-US", {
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
          <span>Library · A place to share knowledge</span>
          <span>Library Management System</span>
        </footer>
      </div>
    </div>
  );
}
