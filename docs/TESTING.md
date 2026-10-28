# Kiểm thử và bằng chứng

Kiểm tra local ngày **28/10/2026**, trên Windows, Node.js 24.14.0, PostgreSQL 17 chạy bằng Docker. Database thực, truy cập qua driver `pg`; không thay bằng mock/in-memory.

## Các kiểm tra đã chạy

| Kiểm tra                                   | Kết quả                                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Cài dependencies backend/frontend          | Thành công; npm audit tại lần cài không báo vulnerability                                               |
| Tạo schema và seed PostgreSQL              | Thành công, 10 sách/5 độc giả                                                                           |
| `npm test`                                 | 14/14 integration tests đạt trên database tạm riêng                                                     |
| `npm run build`                            | Vite production build thành công                                                                        |
| Browser smoke bằng Microsoft Edge headless | CRUD sách, tạo độc giả, mượn/trả, filter, reload route, menu mobile đạt; không có JavaScript page error |
| Kiểm tra ảnh desktop/mobile                | Đã xem ảnh; sửa hình trang trí chồng chữ trên mobile                                                    |

Script API test tạo database `library_test_<random>`, nạp schema/seed, chạy test rồi xóa chính database tạm. Không truncate database đang dùng.

14 trường hợp:

1. Schema/seed chạy hai lần, giữ 10 sách và 5 độc giả, không nhân đôi.
2. Health kết nối PostgreSQL và route không tồn tại trả JSON 404.
3. CRUD sách; tìm theo tên, tác giả, ISBN; phân trang.
4. CRUD độc giả; tìm kiếm; email unique không phân biệt hoa/thường.
5. Body, ID, query, ngày không hợp lệ và ISBN trùng.
6. Chuỗi tìm kiếm dạng SQL injection không thay đổi schema.
7. Mượn/trả cập nhật tồn đúng một lần và không xóa bản ghi có lịch sử.
8. Tám request đồng thời mượn một bản cuối: một thành công, bảy xung đột.
9. Sáu request đồng thời trả cùng phiếu: một thành công, năm xung đột.
10. Sửa tổng số lượng giữ số bản đang mượn, chặn giảm dưới số bản đó.
11. Độc giả không tồn tại rollback tồn kho; sách/phiếu không tồn tại trả 404.
12. Phân loại quá hạn, lọc trạng thái, ngày trả và thống kê dashboard.
13. Origin đúng được phép, origin khác bị từ chối.
14. JSON lỗi trả 400 và không lộ stack trace.

## Chạy lại

```powershell
# Từ library-management, sau khi cài dependencies:
npm run setup:local
npm test
npm run build
```

Để kiểm thử trình duyệt, chạy backend/frontend ở hai terminal rồi mở terminal thứ ba:

```powershell
npm run test:browser
```

Browser test cần `npm ci` tại gốc (cài Playwright), Microsoft Edge và dữ liệu seed. Nó tạo sách/độc giả có định danh riêng, thao tác giao diện qua API thật, rồi dọn đúng dữ liệu do lần chạy đó tạo trong `finally`. Không dùng dữ liệu sản xuất để chạy script QA này. Marker thành công: `BROWSER_SMOKE_SUCCESS`.

Ảnh chụp nằm tại `docs/screenshots/`. Ảnh sách/mobile có thể hiển thị các bản ghi QA trong lúc test; sau test các bản ghi này được dọn. Không phải dữ liệu hardcode của giao diện.

## Phần chưa xác minh

- Chưa push GitHub hay deploy Render trong phiên này: chưa có GitHub/Render CLI hoặc credential kết nối được cấp trong môi trường.
- Chưa xác minh URL cloud, health cloud, CORS giữa hai domain Render hoặc rewrite cloud bằng trình duyệt.
- Chưa chạy kiểm thử tải lớn, các trình duyệt khác Edge hay thiết bị di động thật; mobile được kiểm tra bằng viewport 390 px.
- Browser test là smoke test các luồng chính, không phải kiểm thử mọi tổ hợp dữ liệu/form.

Các lệnh/build/test local không thay thế nghiệm thu cloud. Hướng dẫn và checklist cloud nằm trong README.
