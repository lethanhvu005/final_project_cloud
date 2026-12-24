BEGIN;
INSERT INTO books(title, author, category, isbn, quantity, available_quantity, cover_url) VALUES
('Tôi thấy hoa vàng trên cỏ xanh','Nguyễn Nhật Ánh','Văn học Việt Nam','9786041000001',8,8,'/covers/hoa-vang.svg'),
('Mắt biếc','Nguyễn Nhật Ánh','Văn học Việt Nam','9786041000002',5,5,'/covers/mat-biec.svg'),
('Dế Mèn phiêu lưu ký','Tô Hoài','Thiếu nhi','9786041000003',10,10,'/covers/de-men.svg'),
('Nhà giả kim','Paulo Coelho','Văn học nước ngoài','9786041000004',6,6,'/covers/nha-gia-kim.svg'),
('Hoàng tử bé','Antoine de Saint-Exupéry','Thiếu nhi','9786041000005',7,7,'/covers/hoang-tu-be.svg'),
('Đắc nhân tâm','Dale Carnegie','Kỹ năng sống','9786041000006',8,8,'/covers/dac-nhan-tam.svg'),
('Lược sử thời gian','Stephen Hawking','Khoa học','9786041000007',4,4,'/covers/luoc-su-thoi-gian.svg'),
('Clean Code','Robert C. Martin','Công nghệ','9786041000008',5,5,'/covers/clean-code.svg'),
('Designing Data-Intensive Applications','Martin Kleppmann','Công nghệ','9786041000009',3,3,'/covers/ddia.svg'),
('Tuổi trẻ đáng giá bao nhiêu?','Rosie Nguyễn','Kỹ năng sống','9786041000010',6,6,'/covers/tuoi-tre.svg')
ON CONFLICT (isbn) DO UPDATE SET cover_url = COALESCE(books.cover_url, EXCLUDED.cover_url);
INSERT INTO readers(full_name,email,phone) VALUES
('Nguyễn Minh Anh','minhanh@example.com','0900000001'),
('Trần Hoàng Nam','hoangnam@example.com','0900000002'),
('Lê Thu Hà','thuha@example.com','0900000003'),
('Phạm Gia Bảo','giabao@example.com','0900000004'),
('Võ Khánh Linh','khanhlinh@example.com','0900000005')
ON CONFLICT DO NOTHING;
ALTER TABLE books ADD COLUMN IF NOT EXISTS description TEXT;
UPDATE books b SET cover_url=CASE WHEN b.cover_url IS NULL OR b.cover_url=v.old_path THEN v.url ELSE b.cover_url END,
description=COALESCE(NULLIF(b.description,''),v.summary)
FROM (VALUES
('9786041000001', 'Tôi thấy hoa vàng trên cỏ xanh', '/covers/hoa-vang.svg', 'https://salt.tikicdn.com/media/catalog/product/product/d5/56/6b/506b4f5baeed19a459dce7cea095787e.jpg', 'Hai anh em Thiều và Tường lớn lên ở một miền quê nghèo. Những trò chơi, bí mật và lần ghen tị đầu đời khiến Thiều dần hiểu tình thương của em trai.'),
('9786041000002', 'Mắt biếc', '/covers/mat-biec.svg', 'https://salt.tikicdn.com/media/catalog/product/product/10/d1/35/b2098bf8884bb8a5fbcd42a978a6b601.jpg', 'Ngạn kể lại mối tình dành cho Hà Lan từ những năm tháng ở làng Đo Đo đến khi cả hai lên thành phố và chọn những con đường khác nhau.'),
('9786041000003', 'Dế Mèn phiêu lưu ký', '/covers/de-men.svg', 'https://salt.tikicdn.com/media/catalog/product/product/57/90/f4/b4495afbfb1db7b8702345dc9ad0ab39.jpg', 'Sau cái chết của Dế Choắt, Dế Mèn rời hang, kết bạn với Dế Trũi và học cách chịu trách nhiệm trong hành trình qua thế giới loài vật.'),
('9786041000004', 'Nhà giả kim', '/covers/nha-gia-kim.svg', 'https://salt.tikicdn.com/media/catalog/product/product/45/3b/fc/aa81d0a534b45706ae1eee1e344e80d9.jpg', 'Từ đồng cỏ Tây Ban Nha đến sa mạc Ai Cập, chàng chăn cừu Santiago lần theo một giấc mơ về kho báu và học cách nhận ra điều mình thực sự tìm kiếm.'),
('9786041000005', 'Hoàng tử bé', '/covers/hoang-tu-be.svg', 'https://salt.tikicdn.com/media/catalog/product/product/d0/ba/09/17804041c2830c092d9b2278b8be9b58.jpg', 'Giữa sa mạc Sahara, một phi công gặp cậu bé đến từ tiểu hành tinh B612. Qua câu chuyện về bông hồng và con cáo, cậu kể về tình bạn và trách nhiệm.'),
('9786041000006', 'Đắc nhân tâm', '/covers/dac-nhan-tam.svg', 'https://salt.tikicdn.com/ts/product/8b/90/cb/4040842d50a950dd928533b826e02fc7.jpg', 'Dale Carnegie dùng các tình huống đời thường để bàn về cách lắng nghe, ghi nhận đóng góp và góp ý mà vẫn giữ được sự tôn trọng lẫn nhau.'),
('9786041000007', 'Lược sử thời gian', '/covers/luoc-su-thoi-gian.svg', 'https://salt.tikicdn.com/media/catalog/product/product/c3/04/f9/5471e6cd53f0f023bbf160915a54da7c.jpg', 'Stephen Hawking dẫn người đọc từ những mô hình vũ trụ đầu tiên đến thuyết tương đối, lỗ đen và câu hỏi thời gian có điểm khởi đầu hay không.'),
('9786041000008', 'Clean Code', '/covers/clean-code.svg', 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg?default=false', 'Qua các ví dụ Java, Robert C. Martin phân tích cách đặt tên, chia nhỏ hàm, xử lý lỗi và viết kiểm thử để mã nguồn dễ đọc và dễ sửa.'),
('9786041000009', 'Designing Data-Intensive Applications', '/covers/ddia.svg', 'https://covers.openlibrary.org/b/isbn/9781449373320-L.jpg?default=false', 'Martin Kleppmann so sánh các cách lưu trữ, sao chép và phân vùng dữ liệu, giải thích những đánh đổi giữa độ tin cậy, tính nhất quán và khả năng mở rộng.'),
('9786041000010', 'Tuổi trẻ đáng giá bao nhiêu?', '/covers/tuoi-tre.svg', 'https://salt.tikicdn.com/ts/product/56/ce/23/64b2eaa5b859d8ba1412f1b350c3e128.jpg', 'Rosie Nguyễn chia sẻ trải nghiệm tự học, đọc sách và đi xa, gợi ý cách thử sức với những lựa chọn nghề nghiệp khi còn trẻ.')
) AS v(code,title,old_path,url,summary)
WHERE b.isbn=v.code AND b.title=v.title;
COMMIT;
