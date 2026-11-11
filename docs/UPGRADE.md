# Nâng cấp quản lý danh mục

Đã kiểm tra: 17/17 test API/CSV đạt trên PostgreSQL local riêng; Vite build thành công; Edge headless kiểm tra bộ lọc, sắp xếp, thống kê, tải CSV, xóa bộ lọc, kích thước trang và viewport mobile đạt. Bản nâng cấp chưa được push/deploy lên Render.

- Hiển thị **ảnh bìa sách trực quan** trên toàn bộ hệ thống (Tổng quan, Quản lý sách, Mượn/Trả, Bộ chọn sách): hỗ trợ nhập URL ảnh bìa riêng, chọn mẫu bìa có sẵn hoặc tự động sinh bìa SVG minh họa theo tên sách/thể loại, kèm chế độ xem **Bảng** và **Kệ sách ảnh**.
- Lọc sách theo thể loại và tình trạng còn/hết sách; kết hợp được với tìm kiếm.
- Sắp xếp mới nhất, tên A–Z và số bản còn sẵn tăng dần.
- Chọn 10, 25 hoặc 50 bản ghi mỗi trang cho sách và độc giả.
- Thống kê tổng đầu sách, tổng bản, bản còn sẵn và đang mượn cho **toàn bộ kết quả lọc**, không chỉ trang hiện tại.
- Xuất CSV **trang hiện tại** của sách/độc giả, hỗ trợ tiếng Việt UTF-8 BOM; xử lý dấu nháy/xuống dòng và vô hiệu hóa chuỗi công thức bảng tính.
- Nút xóa bộ lọc để trở lại danh sách mặc định.

API `/api/books` bổ sung `category` (khớp chính xác), `availability` (`ALL`, `AVAILABLE`, `EMPTY`), `sort` (`newest`, `name`, `stock`). Response thêm `categories` cho toàn bộ kho và `summary` cho kết quả lọc. API độc giả hỗ trợ `sort=name`/`newest`. Không cần thay schema hay nạp lại dữ liệu.

## Đưa bản nâng cấp lên Render

Từ thư mục `library-management`, kiểm tra thay đổi rồi commit/push:

```powershell
git diff --stat
git add backend/src backend/test frontend/src docs/UPGRADE.md
git commit -m "Improve catalog filters summaries and CSV exports"
git push origin main
```

Deploy **backend trước**, chờ health connected; sau đó deploy frontend. Nếu Auto Deploy đang bật, Render có thể tự build cả hai khi push. Trong lúc backend chưa cập nhật, frontend mới có thể báo validation lỗi với query mới; tải lại sau khi cả hai dịch vụ Live.

Giữ `VITE_API_URL=https://final-project-cloud-1.onrender.com/api` ở frontend và `CORS_ORIGINS=https://library-frontend-i6qn.onrender.com` ở backend nếu vẫn sử dụng hai URL này. Không đưa `.env` vào Git.

Kiểm thử thủ công: kết hợp từ khóa + thể loại + còn/hết sách, chuyển trang, đổi sort, xuất CSV và đối chiếu số dòng với trang đang xem. Thống kê phải bằng toàn bộ kết quả lọc; xóa bộ lọc phải phục hồi danh sách.
