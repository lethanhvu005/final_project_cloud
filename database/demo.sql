BEGIN;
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

INSERT INTO books(isbn,title,author,category,description,quantity,available_quantity,cover_url) VALUES
('9780060850524', 'Brave New World', 'Aldous Huxley', 'Viễn tưởng', 'Một xã hội nuôi con người trong phòng thí nghiệm đánh đổi tự do cá nhân để duy trì hạnh phúc được lập trình.', 4, 4, 'https://covers.openlibrary.org/b/isbn/9780060850524-L.jpg?default=false'),
('9780061120084', 'To Kill a Mockingbird', 'Harper Lee', 'Văn học nước ngoài', 'Scout nhìn thấy định kiến chủng tộc ở Alabama khi cha cô nhận bào chữa cho Tom Robinson.', 3, 3, 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg?default=false'),
('9780062316097', 'Sapiens', 'Yuval Noah Harari', 'Lịch sử', 'Từ săn bắt hái lượm đến xã hội công nghiệp, tác giả khảo sát cách con người hợp tác qua những niềm tin chung.', 7, 7, 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg?default=false'),
('9780135957059', 'The Pragmatic Programmer', 'David Thomas, Andrew Hunt', 'Công nghệ', 'Những bài học về tự động hóa, kiểm thử và thiết kế giúp lập trình viên thích nghi với yêu cầu thay đổi.', 5, 5, 'https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg?default=false'),
('9780141439518', 'Pride and Prejudice', 'Jane Austen', 'Văn học nước ngoài', 'Elizabeth Bennet phải xem xét lại những ấn tượng ban đầu về Darcy giữa áp lực hôn nhân và địa vị.', 6, 6, 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg?default=false'),
('9780143127741', 'The Body Keeps the Score', 'Bessel van der Kolk', 'Tâm lý học', 'Tác giả tập hợp câu chuyện lâm sàng và nghiên cứu về ảnh hưởng của sang chấn đến cơ thể và trí nhớ.', 2, 2, 'https://covers.openlibrary.org/b/isbn/9780143127741-L.jpg?default=false'),
('9780262046305', 'Introduction to Algorithms', 'Thomas H. Cormen và cộng sự', 'Công nghệ', 'Giáo trình trình bày cách phân tích độ phức tạp, thiết kế thuật toán đồ thị và giải bài toán bằng quy hoạch động.', 4, 4, 'https://covers.openlibrary.org/b/isbn/9780262046305-L.jpg?default=false'),
('9780307474278', 'The Da Vinci Code', 'Dan Brown', 'Trinh thám', 'Một án mạng ở Louvre đưa Robert Langdon và Sophie Neveu vào cuộc truy tìm manh mối ẩn trong tác phẩm nghệ thuật.', 4, 4, 'https://covers.openlibrary.org/b/isbn/9780307474278-L.jpg?default=false'),
('9780307887443', 'Ready Player One', 'Ernest Cline', 'Viễn tưởng', 'Wade Watts giải những câu đố về văn hóa đại chúng trong thế giới ảo OASIS để tìm di sản của người sáng lập.', 3, 3, 'https://covers.openlibrary.org/b/isbn/9780307887443-L.jpg?default=false'),
('9780374533557', 'Thinking, Fast and Slow', 'Daniel Kahneman', 'Tâm lý học', 'Các thí nghiệm về trực giác và suy luận cho thấy vì sao ta thường đánh giá sai xác suất và rủi ro.', 7, 7, 'https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg?default=false'),
('9780399590504', 'Educated', 'Tara Westover', 'Hồi ký', 'Tara kể lại hành trình từ vùng núi Idaho đến giảng đường đại học và những xung đột với gia đình khi cô tự chọn con đường học tập.', 5, 5, 'https://covers.openlibrary.org/b/isbn/9780399590504-L.jpg?default=false'),
('9780441172719', 'Dune', 'Frank Herbert', 'Viễn tưởng', 'Paul Atreides đến hành tinh sa mạc Arrakis, nơi quyền kiểm soát nguồn hương dược quyết định vận mệnh các gia tộc.', 6, 6, 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg?default=false'),
('9780451524935', '1984', 'George Orwell', 'Viễn tưởng', 'Winston Smith sửa lại tư liệu lịch sử cho chính quyền nhưng âm thầm ghi nhật ký để giữ lấy ký ức của mình.', 2, 2, 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg?default=false'),
('9780547928227', 'The Hobbit', 'J. R. R. Tolkien', 'Kỳ ảo', 'Bilbo rời căn nhà ấm áp cùng mười ba người lùn đi tìm kho báu do rồng Smaug canh giữ.', 4, 4, 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg?default=false'),
('9780553293357', 'Foundation', 'Isaac Asimov', 'Viễn tưởng', 'Hari Seldon dự đoán đế chế Ngân Hà sụp đổ và tập hợp các nhà khoa học để gìn giữ tri thức.', 4, 4, 'https://covers.openlibrary.org/b/isbn/9780553293357-L.jpg?default=false'),
('9780590353427', 'Harry Potter and the Sorcerer’s Stone', 'J. K. Rowling', 'Kỳ ảo', 'Trong năm học đầu tiên tại Hogwarts, Harry cùng Ron và Hermione lần theo bí mật phía sau cánh cửa bị cấm.', 3, 3, 'https://covers.openlibrary.org/b/isbn/9780590353427-L.jpg?default=false'),
('9780735211292', 'Atomic Habits', 'James Clear', 'Kỹ năng sống', 'Tác giả hướng dẫn cách thay đổi môi trường và chia nhỏ hành động để duy trì một thói quen mỗi ngày.', 7, 7, 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg?default=false'),
('9780743273565', 'The Great Gatsby', 'F. Scott Fitzgerald', 'Văn học nước ngoài', 'Qua lời kể của Nick, những bữa tiệc xa hoa của Gatsby dần hé lộ khát vọng tìm lại tình yêu trong quá khứ.', 5, 5, 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg?default=false'),
('9781492056355', 'Fluent Python', 'Luciano Ramalho', 'Công nghệ', 'Các ví dụ về mô hình dữ liệu, iterator và lập trình bất đồng bộ minh họa cách viết Python tự nhiên và hiệu quả.', 6, 6, 'https://covers.openlibrary.org/b/isbn/9781492056355-L.jpg?default=false'),
('9781617292231', 'Grokking Algorithms', 'Aditya Y. Bhargava', 'Công nghệ', 'Hình minh họa và bài tập nhỏ giải thích tìm kiếm nhị phân, đệ quy, bảng băm và đường đi ngắn nhất.', 2, 2, 'https://covers.openlibrary.org/b/isbn/9781617292231-L.jpg?default=false') ON CONFLICT(isbn) DO NOTHING;
INSERT INTO readers(full_name,email) VALUES
('Lê Hạ Vy', 'havy23@example.org'),
('Đặng Khánh Duy', 'khanhduy24@example.org'),
('Trương Bảo Ngọc', 'baongoc25@example.org'),
('Phan Quang Huy', 'quanghuy26@example.org'),
('Ngô Thảo Nhi', 'thaonhi23@example.org'),
('Hồ Minh Khang', 'minhkhang24@example.org'),
('Đỗ Gia Hân', 'giahan25@example.org'),
('Bùi Nhật Minh', 'nhatminh26@example.org'),
('Trần Hải Yến', 'haiyen23@example.org'),
('Vũ Hoàng Phúc', 'hoangphuc24@example.org'),
('Nguyễn Tường Vi', 'tuongvi25@example.org'),
('Mai Anh Khoa', 'anhkhoa26@example.org'),
('Lý Thanh Trúc', 'thanhtruc23@example.org'),
('Võ Thiên An', 'thienan24@example.org'),
('Đinh Xuân Bách', 'xuanbach25@example.org'),
('Huỳnh Khánh Chi', 'khanhchi26@example.org'),
('Cao Quốc Bảo', 'quocbao23@example.org'),
('Lâm Nhã Uyên', 'nhauyen24@example.org'),
('Phạm Tú Linh', 'tulinh25@example.org'),
('Tạ Đức Long', 'duclong26@example.org') ON CONFLICT DO NOTHING;
WITH sample(code,email,age,term,returned) AS (VALUES
('9780060850524', 'havy23@example.org', 33, 14, 27),
('9780060850524', 'nhatminh26@example.org', 22, 14, -1),
('9780061120084', 'khanhduy24@example.org', 34, 14, 27),
('9780061120084', 'haiyen23@example.org', 18, 14, -1),
('9780062316097', 'baongoc25@example.org', 35, 14, 27),
('9780062316097', 'hoangphuc24@example.org', 17, 14, -1),
('9780135957059', 'quanghuy26@example.org', 36, 14, 27),
('9780135957059', 'tuongvi25@example.org', 13, 14, -1),
('9780141439518', 'thaonhi23@example.org', 37, 14, 27),
('9780141439518', 'anhkhoa26@example.org', 12, 14, -1),
('9780143127741', 'minhkhang24@example.org', 38, 14, 27),
('9780143127741', 'thanhtruc23@example.org', 11, 14, -1),
('9780262046305', 'giahan25@example.org', 39, 14, 27),
('9780262046305', 'thienan24@example.org', 10, 14, -1),
('9780307474278', 'nhatminh26@example.org', 40, 14, 27),
('9780307474278', 'xuanbach25@example.org', 9, 14, -1),
('9780307887443', 'haiyen23@example.org', 41, 14, 27),
('9780307887443', 'khanhchi26@example.org', 7, 14, -1),
('9780374533557', 'hoangphuc24@example.org', 42, 14, 36),
('9780374533557', 'quocbao23@example.org', 6, 14, -1),
('9780399590504', 'tuongvi25@example.org', 43, 14, 36),
('9780399590504', 'nhauyen24@example.org', 5, 14, -1),
('9780441172719', 'anhkhoa26@example.org', 44, 14, 36),
('9780441172719', 'tulinh25@example.org', 4, 14, -1),
('9780451524935', 'thanhtruc23@example.org', 45, 14, 36),
('9780451524935', 'duclong26@example.org', 3, 14, -1),
('9780547928227', 'thienan24@example.org', 46, 14, 36),
('9780547928227', 'havy23@example.org', 2, 14, -1),
('9780553293357', 'xuanbach25@example.org', 47, 14, 36),
('9780553293357', 'khanhduy24@example.org', 1, 14, -1),
('9780590353427', 'khanhchi26@example.org', 48, 14, 36),
('9780590353427', 'baongoc25@example.org', 0, 14, -1),
('9780735211292', 'quocbao23@example.org', 49, 14, 36),
('9780743273565', 'nhauyen24@example.org', 50, 14, 36),
('9781492056355', 'tulinh25@example.org', 51, 14, 45),
('9781617292231', 'duclong26@example.org', 52, 14, 45)), added AS (
INSERT INTO borrow_records(book_id,reader_id,borrow_date,due_date,return_date,status)
SELECT b.id,r.id,current_date-s.age,current_date-s.age+s.term,
CASE WHEN returned>=0 THEN current_date-returned END,
CASE WHEN returned>=0 THEN 'RETURNED' ELSE 'BORROWED' END
FROM sample s JOIN books b ON b.isbn=s.code JOIN readers r ON r.email=s.email
WHERE NOT EXISTS (SELECT 1 FROM borrow_records x WHERE x.book_id=b.id AND x.reader_id=r.id)
AND (returned>=0 OR b.available_quantity>0)
RETURNING book_id,status)
UPDATE books SET available_quantity=available_quantity-1 WHERE id IN
(SELECT book_id FROM added WHERE status='BORROWED');
COMMIT;
