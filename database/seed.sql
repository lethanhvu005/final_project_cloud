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
COMMIT;
