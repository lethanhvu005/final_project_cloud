# REST API — Library Management

Base local: `http://localhost:4000/api`. Cloud: dùng URL Web Service thực tế cộng `/api`. Body JSON, `Content-Type: application/json`.

## Quy ước

Thành công một bản ghi:

```json
{ "success": true, "data": { "id": 1 } }
```

Danh sách:

```json
{
  "success": true,
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "pages": 0 }
}
```

Lỗi:

```json
{ "success": false, "message": "ISBN hoặc email đã tồn tại." }
```

Validation có thêm `errors: [{ field, message }]`. Không trả stack trace, SQL chi tiết hay connection string.

| Status | Ý nghĩa                                                                                |
| ------ | -------------------------------------------------------------------------------------- |
| 200    | Đọc/sửa/xóa/trả thành công                                                             |
| 201    | Tạo sách/độc giả/phiếu mượn thành công                                                 |
| 400    | Body/query/ID/ngày/số lượng không hợp lệ                                               |
| 403    | Origin không thuộc danh sách CORS                                                      |
| 404    | Route hoặc bản ghi không tồn tại                                                       |
| 409    | Trùng ISBN/email, hết sách, trả hai lần, xóa bản ghi có lịch sử, giảm số lượng quá mức |
| 413    | JSON body vượt 32 KB                                                                   |
| 500    | Lỗi xử lý nội bộ, thông báo được ẩn chi tiết                                           |
| 503    | Health check không kết nối PostgreSQL                                                  |

## Sách

| Method | Path                    | Mô tả                           |
| ------ | ----------------------- | ------------------------------- |
| GET    | `/books`                | Danh sách; `q`, `page`, `limit` |
| GET    | `/books/search?q=Clean` | Tìm cùng logic danh sách        |
| GET    | `/books/:id`            | Chi tiết                        |
| POST   | `/books`                | Thêm                            |
| PUT    | `/books/:id`            | Thay thông tin sách             |
| DELETE | `/books/:id`            | Xóa nếu chưa có lịch sử mượn    |

Body POST/PUT:

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "category": "Công nghệ",
  "isbn": "YOUR_UNIQUE_ISBN",
  "quantity": 5
}
```

`title` bắt buộc, trim, 1–200 ký tự; `author` 1–150. `category` tối đa 100, `isbn` tối đa 20, có thể bỏ trống/null. `quantity` phải là JSON number nguyên từ 0 đến 1.000.000; không nhận chuỗi `"5"`. Không gửi `id`, `available_quantity`, `created_at` hoặc trường lạ. Mỗi ISBN không-null duy nhất. Cấu hình này giới hạn độ dài, không xác minh checksum ISBN.

PUT yêu cầu đủ title, author, quantity; bỏ category/isbn sẽ lưu null. Không dùng PUT như PATCH.

## Độc giả

| Method | Path                                 | Mô tả                            |
| ------ | ------------------------------------ | -------------------------------- |
| GET    | `/readers?q=keyword&page=1&limit=10` | Tìm tên/email/điện thoại         |
| GET    | `/readers/:id`                       | Chi tiết                         |
| POST   | `/readers`                           | Thêm                             |
| PUT    | `/readers/:id`                       | Cập nhật                         |
| DELETE | `/readers/:id`                       | Chỉ xóa khi chưa có lịch sử mượn |

```json
{
  "full_name": "Nguyễn Minh Anh",
  "email": "minhanh@example.com",
  "phone": "0901234567"
}
```

`full_name` bắt buộc 1–150 ký tự sau trim. Email tối đa 150, đúng định dạng và được chuyển chữ thường; bỏ trống/null được phép. Phone tùy chọn, tối đa 20; nếu có thì 7–20 ký tự gồm chữ số, dấu `+`, dấu cách, ngoặc, chấm hoặc gạch ngang. Đây là validation định dạng, không phải kiểm chứng số điện thoại thực.

## Mượn/trả

GET `/borrows?q=keyword&status=ALL&page=1&limit=10` tìm theo tên sách/độc giả. Status chấp nhận:

- `ALL`: toàn bộ.
- `BORROWED`: chưa trả và chưa quá hạn.
- `OVERDUE`: chưa trả, hạn trả trước hôm nay.
- `RETURNED`: đã trả.

Response thêm `book_title`, `author`, `reader_name`, `display_status` bên cạnh các cột DB.

POST `/borrows`:

```json
{
  "book_id": 1,
  "reader_id": 1,
  "borrow_date": "2026-10-28",
  "due_date": "2026-11-11"
}
```

Thay ID bằng bản ghi thật và ngày bằng thời điểm thực hành. Ngày phải tồn tại, đúng `YYYY-MM-DD`, hạn trả không trước ngày mượn; không mượn ở tương lai.

PATCH `/borrows/:id/return`:

```json
{ "return_date": "2026-10-28" }
```

Có thể gửi `{}` để lấy ngày hiện tại tại Việt Nam. Chỉ trả một lần; ngày trả không trước ngày mượn và không sau hôm nay. Không có endpoint sửa/xóa lịch sử mượn.

## Dashboard và health

GET `/dashboard/stats` trả:

```text
total_books, total_readers, total_copies, available_copies,
active_borrows, overdue_borrows,
recent_borrows (tối đa 5 phiếu), categories (tối đa 5 thể loại)
```

`total_books` là số đầu sách, không phải tổng số bản. `active_borrows` bao gồm các phiếu quá hạn chưa trả.

GET `/health` thực hiện `SELECT 1` trên PostgreSQL:

```json
{ "success": true, "data": { "status": "ok", "database": "connected" } }
```

## Giới hạn danh sách và bảo toàn dữ liệu

`q` tối đa 200 ký tự; `page` từ 1 đến 100.000, mặc định 1; `limit` từ 1 đến 100, mặc định 10. Trang vượt tổng số trang trả danh sách rỗng. Sắp theo ID giảm dần. Tìm bằng `ILIKE` không phân biệt hoa/thường; không có chức năng bỏ dấu tiếng Việt. `%` và `_` có ý nghĩa wildcard của PostgreSQL.

Toàn bộ giá trị người dùng được truyền qua SQL parameters (`$1`, `$2`...). Tên bảng/cột chỉ lấy từ danh sách cố định của server. Không nhận tên bảng từ request. Transaction dùng một client riêng từ pool, có COMMIT/ROLLBACK và release trong finally.

API quản trị của bài tập chưa có cơ chế đăng nhập. Chỉ cấu hình CORS cho các origin cần thiết; CORS là chính sách trình duyệt, không chặn công cụ HTTP gọi trực tiếp.
