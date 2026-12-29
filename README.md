# Thư viện — Library Management System

Ứng dụng quản lý thư viện cho bài tập Cloud Computing: **React + Node.js/Express + PostgreSQL**, sẵn cấu hình triển khai thành **Render Static Site + Web Service + Postgres**.

Giao diện tiếng Anh sử dụng thanh điều hướng màu xanh đậm và tự điều chỉnh theo kích thước màn hình. Ứng dụng lấy dữ liệu trực tiếp từ API và PostgreSQL. Không sử dụng ORM hay dữ liệu mock ở frontend.

![Dashboard desktop](docs/screenshots/dashboard-desktop.png)

## 1. Chức năng và nguyên tắc nghiệp vụ

- **Sách:** thêm, sửa, xóa, xem chi tiết qua API; tìm theo tên/tác giả/ISBN, phân trang, hiển thị tổng số bản và số bản còn sẵn.
- **Độc giả:** thêm, sửa, xóa; tìm theo tên/email/điện thoại. Email không phân biệt chữ hoa/thường.
- **Mượn/trả:** chọn sách và độc giả, nhập ngày mượn/hạn trả, ghi nhận ngày trả, tìm kiếm và lọc trạng thái.
- **Dashboard:** tổng đầu sách, độc giả, phiếu đang mượn, phiếu quá hạn, năm phiếu gần nhất, thể loại và số bản còn sẵn.
- Form có validation, loading/empty/error state, toast, xác nhận xóa; thao tác không reload trang.

Mỗi phiếu mượn ứng với **một bản sách**. `available_quantity` do server tính; frontend không được tự gán. Khi sửa tổng số lượng, `available_quantity = quantity mới - số bản đang mượn`. Không được giảm tổng dưới số bản đang mượn.

Mượn sách khóa hàng sách bằng `SELECT ... FOR UPDATE`, kiểm tra tồn, tạo phiếu và giảm tồn trong cùng transaction. Trả sách khóa phiếu rồi khóa sách, chỉ chấp nhận phiếu chưa trả và tăng tồn đúng một lần. Lỗi bất kỳ sẽ rollback, connection luôn được release.

`status` lưu `BORROWED` hoặc `RETURNED`; `display_status` tính thêm `OVERDUE` từ hạn trả và ngày hiện tại tại Việt Nam. Ngày đến hạn hôm nay chưa tính là quá hạn. Dashboard **On loan** gồm tất cả phiếu chưa trả, kể cả quá hạn; bộ lọc **On loan** chỉ lấy phiếu chưa quá hạn để không trùng bộ lọc **Overdue**.

Không xóa sách/độc giả đã có lịch sử mượn, kể cả phiếu đã trả, để bảo toàn lịch sử. Không nhận ngày mượn tương lai; ngày trả phải từ ngày mượn đến hôm nay.

Phạm vi bài tập là không gian thủ thư dùng chung, **chưa có đăng nhập/phân quyền**. CORS không thay thế xác thực; khi triển khai công khai để chấm bài chỉ sử dụng dữ liệu mẫu, không nhập thông tin độc giả thật.

## 2. Cấu trúc

```text
library-management/
├── frontend/
│   ├── src/{components,hooks,layouts,pages,services}/
│   ├── src/{App.jsx,main.jsx,styles.css}
│   ├── .env.example
│   └── vite.config.js
├── backend/
│   ├── src/{config,controllers,routes,services,middlewares}/
│   ├── src/{app.js,server.js}
│   ├── scripts/{database.js,browser-smoke.mjs}
│   ├── test/{run.mjs,integration.test.js}
│   └── .env.example
├── database/{schema.sql,seed.sql}
├── scripts/setup-local.mjs
├── docs/{API.md,TESTING.md,screenshots/}
├── compose.yaml
├── render.yaml
└── README.md
```

Quan hệ: `books 1—N borrow_records N—1 readers`. Schema có identity PK, FK RESTRICT, UNIQUE, NOT NULL, CHECK cho tồn kho/ngày/trạng thái và index các FK, hạn trả. Seed có 10 sách và 5 độc giả minh họa; ISBN, email và điện thoại mẫu không phải thông tin kiểm chứng ngoài đời.

`schema.sql` dùng `CREATE ... IF NOT EXISTS`; `seed.sql` dùng `ON CONFLICT DO NOTHING`. Có thể chạy lại mà không xóa hay ghi đè bản ghi hiện hữu. Đây là schema khởi tạo, không phải công cụ migration: khi thay đổi cấu trúc một database đã có, cần migration riêng, không kỳ vọng `IF NOT EXISTS` sửa bảng cũ.

## 3. Cài đặt công cụ

1. Cài **Node.js 24 LTS** từ trang [Node.js](https://nodejs.org/en/download). Dự án yêu cầu Node từ `22.12.0`; đã chạy trên `24.14.0`. Giữ tùy chọn thêm Node/npm vào PATH, mở lại PowerShell.
2. Cài **Git for Windows**, kiểm tra `git --version`.
3. Chọn **một** cách chạy PostgreSQL:
   - Dễ nhất: Docker Desktop với Linux containers, mở Docker và đợi engine sẵn sàng.
   - Hoặc PostgreSQL 17 qua [bộ cài Windows](https://www.postgresql.org/download/windows/), chọn PostgreSQL Server, pgAdmin và Command Line Tools. Đặt mật khẩu riêng cho tài khoản `postgres`, giữ cổng 5432. Thêm thư mục `bin` của PostgreSQL vào PATH để dùng `psql`.

Kiểm tra:

```powershell
node --version
npm --version
git --version
# Nếu dùng Docker:
docker info
# Nếu dùng PostgreSQL cài trực tiếp:
psql --version
```

Mọi lệnh bên dưới, trừ khi ghi khác, chạy trong thư mục `library-management`.

## 4. Chạy local nhanh với Docker

```powershell
cd "C:\Project_Four_Year\Cloud\final_project\library-management"
npm ci
npm run install:all
npm run setup:local
```

`setup:local` tạo mật khẩu ngẫu nhiên tại `.local/postgres.env`, tạo `.env` nếu chưa có, chạy PostgreSQL 17 tại **localhost:55432**, chờ DB healthy, rồi nạp schema và seed. Không ghi đè `.env` đã tồn tại. Nếu bạn từng cấu hình database khác trong `backend/.env`, kiểm tra lại file đó trước khi chạy setup vì script SQL sử dụng chính `DATABASE_URL` hiện có.

Terminal 1:

```powershell
npm run dev:backend
```

Terminal 2:

```powershell
npm run dev:frontend
```

- Website: **http://localhost:5173**.
- Health/API: **http://localhost:4000/api/health**.
- PostgreSQL: `localhost:55432`, database `library_management`, user `library_app`; mật khẩu chỉ nằm trong file local được Git bỏ qua.

Tắt PostgreSQL khi không dùng:

```powershell
docker compose --env-file .local/postgres.env -p library-management stop
```

Chạy lại `npm run setup:local` để khởi động lại. Volume giữ dữ liệu qua lần khởi động. Không xóa volume nếu muốn giữ dữ liệu.

## 5. Cách thay thế: PostgreSQL cài trực tiếp

Không cần thực hiện mục này nếu đã dùng Docker ở mục 4.

Mở `psql` và tạo database; nhập mật khẩu khi được hỏi:

```powershell
psql -U postgres -h localhost
```

Trong `psql`:

```sql
CREATE DATABASE library_management;
\q
```

Chuẩn bị file cấu hình (chỉ copy khi chưa có file đích):

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Sửa `backend/.env` bằng trình soạn thảo:

```dotenv
PORT=4000
DATABASE_URL=postgresql://YOUR_USER:YOUR_URL_ENCODED_PASSWORD@localhost:5432/library_management
PG_SSL=false
CORS_ORIGINS=http://localhost:5173
NODE_ENV=development
```

Thay user/mật khẩu bằng giá trị thực của bạn. Mật khẩu có ký tự đặc biệt phải URL-encode; không đưa connection string vào Git, ảnh chụp hay báo cáo. `frontend/.env` chỉ chứa thông tin công khai:

```dotenv
VITE_API_URL=http://localhost:4000/api
```

Cài dependencies, tạo bảng và dữ liệu:

```powershell
npm ci
npm run install:all
npm --prefix backend run db:init
npm --prefix backend run db:seed
```

Hoặc chạy SQL trực tiếp bằng `psql` thay hai lệnh cuối:

```powershell
psql -U postgres -h localhost -d library_management -v ON_ERROR_STOP=1 -f database/schema.sql
psql -U postgres -h localhost -d library_management -v ON_ERROR_STOP=1 -f database/seed.sql
```

Khởi động hai terminal như mục 4. Khi sửa biến môi trường, khởi động lại backend/Vite.

## 6. Kiểm tra ứng dụng và REST API

```powershell
Invoke-RestMethod http://localhost:4000/api/health
Invoke-RestMethod "http://localhost:4000/api/books/search?q=Clean"
Invoke-RestMethod http://localhost:4000/api/dashboard/stats
```

Thêm sách qua API:

```powershell
$bookBody = @{ title = 'Cloud Computing'; author = 'Tác giả thực hành'; category = 'Công nghệ'; quantity = 3 } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/books -ContentType 'application/json; charset=utf-8' -Body ([System.Text.Encoding]::UTF8.GetBytes($bookBody))
```

Lệnh trên tạo dữ liệu thật. API trả `201` và `data.id` của sách vừa thêm. Tra cứu toàn bộ endpoint/body/status tại [docs/API.md](docs/API.md).

Luồng kiểm tra bằng giao diện:

1. Vào **Book catalog**, thêm sách có tổng số lượng 1; tìm theo ISBN hoặc tên vừa nhập.
2. Sửa tên/thể loại, kiểm tra thay đổi còn nguyên sau khi refresh.
3. Vào **Readers**, thêm một độc giả.
4. Vào **Loans & returns → New loan**, chọn sách/độc giả, chọn ngày mượn và hạn trả.
5. Kiểm tra số bản sẵn có giảm từ 1 xuống 0. Không thể mượn tiếp khi hết sách.
6. Bấm **Return**, số bản sẵn có trở lại 1; phiếu chuyển sang **Returned**.
7. Thử xóa sách/độc giả đã có lịch sử: API từ chối. Thử xóa bản ghi mới chưa được mượn: thành công.
8. Tạo phiếu có ngày mượn và hạn trả trong quá khứ để kiểm tra **Overdue** và Dashboard.

Kiểm thử tự động:

```powershell
npm test
npm run build
# Cần backend/frontend đang chạy, Microsoft Edge và npm ci ở thư mục gốc:
npm run test:browser
```

`npm test` tạo database tạm tên ngẫu nhiên, chạy 14 integration tests với PostgreSQL thật rồi chỉ xóa database tạm đó. User DB cần quyền `CREATEDB`; chỉ chạy trên môi trường local dành cho phát triển. Xem bằng chứng và giới hạn tại [docs/TESTING.md](docs/TESTING.md).

## 7. Đưa mã nguồn lên GitHub

Thư mục `library-management` là **gốc repository**; không đặt thêm một cấp thư mục bao ngoài khi push theo hướng dẫn này.

1. Đăng nhập GitHub, chọn **New repository**, đặt tên `library-management`, chọn public/private theo yêu cầu môn học. Không tạo README mới vì dự án đã có.
2. Lấy URL repository thật từ nút **Code → HTTPS**.
3. Chạy:

```powershell
git init -b main
git add .
git status
git diff --cached --stat
git commit -m "Build library management with React Express and PostgreSQL"
# Thay YOUR_GITHUB_REPOSITORY_URL bằng URL vừa lấy ở GitHub:
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Nếu Git chưa có danh tính, cấu hình `git config user.name` và `git config user.email` bằng thông tin của bạn trước khi commit. Nếu repository đã được khởi tạo thì bỏ qua `git init`; nếu đã có remote `origin`, kiểm tra `git remote -v` trước khi thêm.

`.gitignore` đã loại `.env`, `.env.*` (trừ `.env.example`), `.local`, `node_modules`, `dist`, log. Kiểm tra danh sách staged trước khi commit. Nếu lộ mật khẩu, thay mật khẩu và gỡ khỏi lịch sử Git; thêm `.gitignore` sau đó không tự xóa bí mật khỏi commit cũ.

## 8. Tạo Render PostgreSQL

Hướng dẫn này dựa trên [Render Postgres](https://render.com/docs/postgresql-creating-connecting). Render cấp Internal URL cho dịch vụ cùng tài khoản/cùng region và External URL để máy ngoài Render kết nối.

1. Đăng nhập Render Dashboard, chọn **New → Postgres**.
2. Name: `library-db`; Database: `library_management`; User: `library_app`.
3. Chọn PostgreSQL 17, region **Singapore**; backend phải cùng region.
4. Chọn gói phù hợp với tài khoản/bài tập; kiểm tra giới hạn và thời hạn hiển thị trong Dashboard trước khi tạo.
5. Chờ trạng thái **Available**.
6. Mở **Connect** hoặc phần thông tin kết nối. Sao chép **Internal Database URL** để cấu hình backend và **External Database URL** khi nạp SQL từ máy local. Không dùng Internal URL trên máy Windows vì hostname nội bộ không truy cập từ internet.

## 9. Deploy backend Node.js Web Service

Theo [hướng dẫn Express của Render](https://render.com/docs/deploy-node-express-app): kết nối repository, đặt lệnh build/start; service nhận URL thật sau khi deploy.

1. **New → Web Service**, kết nối tài khoản GitHub và chọn repository đã push.
2. Runtime **Node**, branch `main`, region giống database.
3. **Root Directory: để trống** để backend truy cập được cả thư mục `database/` ở gốc repo.
4. **Build Command:** `npm --prefix backend ci`.
5. **Start Command:** `npm --prefix backend run db:init && npm --prefix backend start`.
6. **Health Check Path:** `/api/health`.
7. Thêm biến môi trường:

| Biến           | Giá trị cần điền                                                            |
| -------------- | --------------------------------------------------------------------------- |
| `NODE_VERSION` | `24.14.0`                                                                   |
| `NODE_ENV`     | `production`                                                                |
| `DATABASE_URL` | Internal Database URL lấy từ database vừa tạo                               |
| `PG_SSL`       | `false` cho kết nối nội bộ theo cấu hình này                                |
| `CORS_ORIGINS` | Tạm đặt `http://localhost:5173`; thay bằng origin Static Site thật ở mục 11 |

Render cung cấp `PORT`; server đọc `process.env.PORT` và bind `0.0.0.0`. Không hardcode cổng Render.

Kết nối local không dùng TLS. Với Internal URL, cấu hình trên dùng mạng nội bộ; TLS nội bộ Render là tùy chọn. Với External URL dùng từ máy local, đặt `PG_SSL=true` để bật TLS và xác minh chứng chỉ. Không thêm `sslmode/sslcert/sslkey/sslrootcert` vào URL khi dùng cấu hình SSL riêng, vì chúng có thể ghi đè `ssl` của `pg`. Tham khảo [node-postgres SSL](https://node-postgres.com/features/ssl).

8. Bấm deploy. Log phải có `schema.sql: thành công` và thông báo API đang chạy.
9. Sao chép **URL thực tế của Web Service** trên Dashboard; mở URL đó với đường dẫn `/api/health`. Chỉ khi nhận `success: true` và `database: connected` mới xác nhận backend đã kết nối DB trên cloud.

Không có URL Render được tạo sẵn trong repository này.

## 10. Nạp dữ liệu mẫu lên Render

Schema được tạo bởi Start Command; seed không tự chạy mỗi lần deploy. Bạn có thể tự nhập sách/độc giả từ UI, hoặc nạp mẫu một lần.

Nếu tài khoản/gói dịch vụ có Render Shell, chạy tại root repository của service:

```sh
npm --prefix backend run db:seed
```

Nếu không có Shell, nạp từ máy Windows:

1. Trong `backend/`, tạo file **`.env.render`** chỉ trên máy của bạn:

```dotenv
DATABASE_URL=PASTE_YOUR_REAL_EXTERNAL_DATABASE_URL_HERE
PG_SSL=true
```

2. Thay placeholder bằng External Database URL thật; không có `sslmode` trong URL. Nếu Render hạn chế IP, cho phép IP máy hiện tại trong Networking.
3. Chạy từ `backend/`:

```powershell
node --env-file=.env.render scripts/database.js schema
node --env-file=.env.render scripts/database.js seed
```

Node đọc `.env.render` vào process; `dotenv` không ghi đè bằng `.env` local. Không chạy server với file cloud này nếu chỉ cần nạp SQL. File `.env.render` được Git bỏ qua.

## 11. Deploy React Static Site và CORS

1. Render **New → Static Site**, chọn cùng GitHub repository, branch `main`.
2. **Root Directory: để trống**.
3. **Build Command:** `npm --prefix frontend ci && npm --prefix frontend run build`.
4. **Publish Directory:** `frontend/dist`.
5. Environment: `NODE_VERSION=24.14.0`; `VITE_API_URL` bằng **URL Web Service thực tế + `/api`**. Đây là URL HTTPS của API, tuyệt đối không phải connection string PostgreSQL.
6. Tạo Static Site, lấy URL HTTPS thật do Render cấp.
7. Vào **Redirects/Rewrites**, thêm **Source `/*` → Destination `/index.html` → Action Rewrite**. Quy tắc này phục vụ các route React Router khi refresh `/books`, `/readers`, `/borrows`. Theo [Render Rewrites](https://render.com/docs/redirects-rewrites).
8. Quay lại Web Service → Environment → đặt `CORS_ORIGINS` bằng **origin của Static Site vừa tạo**, không có dấu `/` cuối và không có `/api`. Save/redeploy backend.
9. Nếu cần cả local và cloud, `CORS_ORIGINS` chứa hai origin cách nhau bằng dấu phẩy. Không dùng `*`.
10. Mở Static Site, thử tạo và tìm sách. Trong DevTools → Network, request phải gọi đúng Web Service HTTPS, không gọi localhost.

`VITE_API_URL` được nhúng lúc build. Sửa biến này phải build/redeploy Static Site. Sửa `CORS_ORIGINS` cần restart/redeploy backend.

### Tùy chọn Blueprint

`render.yaml` cấu hình cùng ba thành phần. Có thể dùng **New → Blueprint** và chọn repository gốc. Hai biến `CORS_ORIGINS`, `VITE_API_URL` có `sync: false` để bạn tự nhập. Khi chưa có URL, tạo theo hướng dẫn thủ công ở trên sẽ dễ hơn; nếu dùng Blueprint, cập nhật hai biến bằng URL thực tế sau khi các resource đã được cấp rồi redeploy. Không suy đoán URL từ tên service.

Blueprint chọn gói `free`; nếu tài khoản không hỗ trợ, điều chỉnh gói theo Dashboard trước khi tạo. Cấu hình này được đối chiếu với [Blueprint Reference](https://render.com/docs/blueprint-spec); chưa có kết quả triển khai Render trong phiên xây dựng local.

## 12. Nghiệm thu sau deployment

1. Health cloud trả 200 và `database: connected`.
2. Thêm sách bằng giao diện cloud; tìm tên/tác giả/ISBN đó.
3. Refresh `/books` trực tiếp; trang vẫn tải, bản ghi còn tồn tại.
4. Sửa số lượng, tạo độc giả, tạo phiếu mượn; tồn kho giảm đúng một bản.
5. Trả sách; tồn kho phục hồi, không xuất hiện hành động trả lần hai.
6. Tạo phiếu quá hạn và kiểm tra Dashboard/bộ lọc.
7. Kiểm tra một request không hợp lệ trả 400, xóa bản ghi có lịch sử trả 409.
8. Chụp ảnh Static Site, health, Render service status, dữ liệu PostgreSQL; che mọi connection string/mật khẩu khi làm báo cáo.
9. Ghi lại URL thật và thời điểm kiểm tra. Không dùng kết quả local để kết luận cloud đã chạy.

## 13. Lỗi thường gặp

| Hiện tượng                                | Kiểm tra/cách sửa                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Docker daemon chưa chạy                   | Mở Docker Desktop, chờ engine; kiểm tra `docker info` rồi chạy setup lại.                                     |
| Cổng 55432 bận                            | Dừng instance trùng cổng hoặc sửa mapping trong `compose.yaml` và port của `DATABASE_URL` cho khớp.           |
| `password authentication failed`          | Kiểm tra user/password thực; mật khẩu Docker đã lưu trong volume không đổi chỉ bằng việc sửa file env.        |
| Health 503 / `ECONNREFUSED`               | PostgreSQL chưa chạy, sai host/port, hoặc dùng Internal URL Render trên máy local.                            |
| `ENOTFOUND` khi chạy local                | Dùng External URL cho DB Render, không dùng hostname nội bộ.                                                  |
| `relation ... does not exist`             | Chạy `db:init` với đúng `DATABASE_URL`; không chỉ chạy seed.                                                  |
| Lỗi TLS/chứng chỉ                         | Local: `PG_SSL=false`; Render External: `PG_SSL=true`, hostname đầy đủ; tránh `sslmode` ghi đè cấu hình `pg`. |
| Browser báo CORS                          | Origin phải đúng protocol, hostname, port; không có path hoặc dấu `/` cuối; redeploy backend sau sửa.         |
| API chạy nhưng frontend báo Network Error | Kiểm tra `VITE_API_URL`, `/api` và HTTPS; rebuild frontend sau sửa env.                                       |
| Refresh `/books` bị 404 trên Render       | Thêm rewrite `/*` → `/index.html`, action Rewrite.                                                            |
| Start không tìm thấy SQL                  | Để Root Directory trống; dùng lệnh npm với `--prefix backend`.                                                |
| Lỗi 409 khi xóa                           | Bản ghi đã có lịch sử mượn; đây là ràng buộc chủ đích.                                                        |
| Lỗi 409 khi sửa số lượng                  | Tổng mới nhỏ hơn số bản đang được mượn.                                                                       |
| `npm test` báo quyền tạo database         | Chạy trên DB phát triển với role có CREATEDB hoặc dùng Docker setup của dự án.                                |
| Browser test không tìm được Edge          | Cài Microsoft Edge hoặc sửa `channel` theo browser hiện có; đây là script QA local.                           |
| Web Service chưa phản hồi ngay            | Xem trạng thái/log trên Render, đợi khởi động và bấm Thử lại; đối chiếu giới hạn gói tài khoản.               |

## 14. Kế hoạch bài tập 7 ngày, mỗi ngày 2 giờ

| Ngày | Nội dung                                        | Kết quả cần trình bày                            |
| ---- | ----------------------------------------------- | ------------------------------------------------ |
| 1    | Khởi tạo React/Express, PostgreSQL, schema/seed | Sơ đồ bảng, kết nối và dữ liệu mẫu               |
| 2    | API thêm/liệt kê sách                           | POST/GET chạy với PostgreSQL                     |
| 3    | Tìm kiếm, sửa, xóa, validation                  | Các request đúng/sai và status tương ứng         |
| 4    | Trang React quản lý sách                        | CRUD, tìm kiếm qua Axios                         |
| 5    | Độc giả, transaction mượn/trả, Dashboard        | Luồng mượn/trả và thống kê                       |
| 6    | GitHub, Render Postgres/API/Static Site         | URL thật, cấu hình env, CORS và rewrite          |
| 7    | Kiểm thử, sửa lỗi và báo cáo                    | Bằng chứng chạy local/cloud, tài liệu hoàn chỉnh |

Đây là kế hoạch học/thuyết trình, không phải tuyên bố dự án đã được thực hiện trong bảy ngày.

## Bản cập nhật thư viện

Neon đã có dữ liệu. Không cần chạy seed lại. Để cập nhật giao diện, triển khai frontend với VITE_API_URL trỏ đến https://final-project-cloud-1.onrender.com/api và giữ cấu hình Render hiện tại.

Với PostgreSQL mới, chạy database/schema.sql, database/seed.sql rồi database/demo.sql theo thứ tự. Demo thêm 20 sách, 20 độc giả giả lập và 36 lượt mượn. Phiếu cũ trên Neon không được sao chép vào mã nguồn. ISBN của 10 bản ghi ban đầu là mã mẫu. URL bìa từ Tiki và Open Library, ảnh dự phòng được tạo tự động khi nguồn ngoài không khả dụng. Phần giới thiệu sách hiển thị trong cửa sổ chi tiết.
