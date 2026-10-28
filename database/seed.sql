BEGIN;
INSERT INTO books(title, author, category, isbn, quantity, available_quantity) VALUES
('Tôi thấy hoa vàng trên cỏ xanh','Nguyễn Nhật Ánh','Văn học Việt Nam','9786041000001',8,8),
('Mắt biếc','Nguyễn Nhật Ánh','Văn học Việt Nam','9786041000002',5,5),
('Dế Mèn phiêu lưu ký','Tô Hoài','Thiếu nhi','9786041000003',10,10),
('Nhà giả kim','Paulo Coelho','Văn học nước ngoài','9786041000004',6,6),
('Hoàng tử bé','Antoine de Saint-Exupéry','Thiếu nhi','9786041000005',7,7),
('Đắc nhân tâm','Dale Carnegie','Kỹ năng sống','9786041000006',8,8),
('Lược sử thời gian','Stephen Hawking','Khoa học','9786041000007',4,4),
('Clean Code','Robert C. Martin','Công nghệ','9786041000008',5,5),
('Designing Data-Intensive Applications','Martin Kleppmann','Công nghệ','9786041000009',3,3),
('Tuổi trẻ đáng giá bao nhiêu?','Rosie Nguyễn','Kỹ năng sống','9786041000010',6,6)
ON CONFLICT (isbn) DO NOTHING;
INSERT INTO readers(full_name,email,phone) VALUES
('Nguyễn Minh Anh','minhanh@example.com','0900000001'),
('Trần Hoàng Nam','hoangnam@example.com','0900000002'),
('Lê Thu Hà','thuha@example.com','0900000003'),
('Phạm Gia Bảo','giabao@example.com','0900000004'),
('Võ Khánh Linh','khanhlinh@example.com','0900000005')
ON CONFLICT DO NOTHING;
COMMIT;
