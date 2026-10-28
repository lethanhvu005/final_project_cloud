import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import Dashboard from "./pages/Dashboard";
import Catalog from "./pages/Catalog";
import Borrows from "./pages/Borrows";
import { ToastProvider } from "./components/UI";
export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route
              path="books"
              element={<Catalog key="books" resource="books" />}
            />
            <Route
              path="readers"
              element={<Catalog key="readers" resource="readers" />}
            />
            <Route path="borrows" element={<Borrows />} />
            <Route
              path="*"
              element={
                <div className="state">
                  <h1>Không tìm thấy trang</h1>
                  <Link className="button primary" to="/">
                    Về tổng quan
                  </Link>
                </div>
              }
            />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
