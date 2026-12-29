// Keep stored categories intact. The API filters on the original value.
const labels = new Map([
  ["Chưa phân loại", "Uncategorized"],
  ["Văn học Việt Nam", "Vietnamese literature"],
  ["Văn học nước ngoài", "World literature"],
  ["Thiếu nhi", "Children’s books"],
  ["Kỹ năng sống", "Life skills"],
  ["Khoa học", "Science"],
  ["Công nghệ", "Technology"],
  ["Viễn tưởng", "Science fiction"],
  ["Lịch sử", "History"],
  ["Tâm lý học", "Psychology"],
  ["Trinh thám", "Mystery"],
  ["Hồi ký", "Memoir"],
  ["Kỳ ảo", "Fantasy"],
]);

export function categoryLabel(value) {
  return labels.get(value) || value || "Uncategorized";
}

export function categoryValue(input, categories = [], original) {
  const value = input.trim();
  if (original && categoryLabel(original) === value) return original;
  if (categories.includes(value)) return value;
  return categories.find((key) => categoryLabel(key) === value) ?? value;
}

export function countLabel(count, singular, plural = `${singular}s`) {
  return `${count.toLocaleString("en-US")} ${count === 1 ? singular : plural}`;
}

// Match only the original demo text so custom descriptions always take precedence.
const descriptions = new Map([
  [
    "Hai anh em Thiều và Tường lớn lên ở một miền quê nghèo. Những trò chơi, bí mật và lần ghen tị đầu đời khiến Thiều dần hiểu tình thương của em trai.",
    "Brothers Thiều and Tường grow up in a poor village. Games, secrets and a moment of jealousy help Thiều understand how much his younger brother loves him.",
  ],
  [
    "Ngạn kể lại mối tình dành cho Hà Lan từ những năm tháng ở làng Đo Đo đến khi cả hai lên thành phố và chọn những con đường khác nhau.",
    "Ngạn recalls his love for Hà Lan, from their childhood in the village of Đo Đo to the years when they move to the city and choose different paths.",
  ],
  [
    "Sau cái chết của Dế Choắt, Dế Mèn rời hang, kết bạn với Dế Trũi và học cách chịu trách nhiệm trong hành trình qua thế giới loài vật.",
    "After Dế Choắt dies, Dế Mèn leaves home, befriends Dế Trũi and learns to take responsibility for his actions as he explores the animal world.",
  ],
  [
    "Từ đồng cỏ Tây Ban Nha đến sa mạc Ai Cập, chàng chăn cừu Santiago lần theo một giấc mơ về kho báu và học cách nhận ra điều mình thực sự tìm kiếm.",
    "From the pastures of Spain to the Egyptian desert, a shepherd named Santiago follows a dream about buried treasure and discovers what he truly seeks.",
  ],
  [
    "Giữa sa mạc Sahara, một phi công gặp cậu bé đến từ tiểu hành tinh B612. Qua câu chuyện về bông hồng và con cáo, cậu kể về tình bạn và trách nhiệm.",
    "A pilot stranded in the Sahara meets a boy from a tiny planet. Through stories of a rose and a fox, the boy shares what he has learned about friendship and responsibility.",
  ],
  [
    "Dale Carnegie dùng các tình huống đời thường để bàn về cách lắng nghe, ghi nhận đóng góp và góp ý mà vẫn giữ được sự tôn trọng lẫn nhau.",
    "Dale Carnegie draws on everyday situations to show how to listen, recognize other people’s contributions and offer feedback with respect.",
  ],
  [
    "Stephen Hawking dẫn người đọc từ những mô hình vũ trụ đầu tiên đến thuyết tương đối, lỗ đen và câu hỏi thời gian có điểm khởi đầu hay không.",
    "Stephen Hawking traces ideas about the universe from early models to relativity and black holes, asking whether time itself had a beginning.",
  ],
  [
    "Qua các ví dụ Java, Robert C. Martin phân tích cách đặt tên, chia nhỏ hàm, xử lý lỗi và viết kiểm thử để mã nguồn dễ đọc và dễ sửa.",
    "Robert C. Martin uses Java examples to show how thoughtful naming, small functions, error handling and tests make code easier to read and change.",
  ],
  [
    "Martin Kleppmann so sánh các cách lưu trữ, sao chép và phân vùng dữ liệu, giải thích những đánh đổi giữa độ tin cậy, tính nhất quán và khả năng mở rộng.",
    "Martin Kleppmann compares ways to store, replicate and partition data, exploring the trade-offs between reliability, scalability and maintainability.",
  ],
  [
    "Rosie Nguyễn chia sẻ trải nghiệm tự học, đọc sách và đi xa, gợi ý cách thử sức với những lựa chọn nghề nghiệp khi còn trẻ.",
    "Rosie Nguyễn reflects on independent learning, reading and travel, and suggests ways to explore career options early in life.",
  ],
  [
    "Một xã hội nuôi con người trong phòng thí nghiệm đánh đổi tự do cá nhân để duy trì hạnh phúc được lập trình.",
    "A society that raises humans in laboratories trades personal freedom for a carefully engineered kind of happiness.",
  ],
  [
    "Scout nhìn thấy định kiến chủng tộc ở Alabama khi cha cô nhận bào chữa cho Tom Robinson.",
    "Scout witnesses racial prejudice in Alabama when her father defends Tom Robinson in court.",
  ],
  [
    "Từ săn bắt hái lượm đến xã hội công nghiệp, tác giả khảo sát cách con người hợp tác qua những niềm tin chung.",
    "From hunter-gatherer societies to the industrial age, Yuval Noah Harari explores how shared beliefs enable people to cooperate.",
  ],
  [
    "Những bài học về tự động hóa, kiểm thử và thiết kế giúp lập trình viên thích nghi với yêu cầu thay đổi.",
    "Lessons in automation, testing and design help programmers adapt as requirements change.",
  ],
  [
    "Elizabeth Bennet phải xem xét lại những ấn tượng ban đầu về Darcy giữa áp lực hôn nhân và địa vị.",
    "Elizabeth Bennet reconsiders her first impressions of Darcy amid family pressure and the social expectations surrounding marriage.",
  ],
  [
    "Tác giả tập hợp câu chuyện lâm sàng và nghiên cứu về ảnh hưởng của sang chấn đến cơ thể và trí nhớ.",
    "Bessel van der Kolk brings together clinical accounts and research on the effects of trauma on the body and memory.",
  ],
  [
    "Giáo trình trình bày cách phân tích độ phức tạp, thiết kế thuật toán đồ thị và giải bài toán bằng quy hoạch động.",
    "This textbook introduces complexity analysis, graph algorithms and dynamic programming.",
  ],
  [
    "Một án mạng ở Louvre đưa Robert Langdon và Sophie Neveu vào cuộc truy tìm manh mối ẩn trong tác phẩm nghệ thuật.",
    "A murder at the Louvre sends Robert Langdon and Sophie Neveu in search of clues hidden in works of art.",
  ],
  [
    "Wade Watts giải những câu đố về văn hóa đại chúng trong thế giới ảo OASIS để tìm di sản của người sáng lập.",
    "Wade Watts solves pop culture puzzles in a virtual world to win its creator’s fortune.",
  ],
  [
    "Các thí nghiệm về trực giác và suy luận cho thấy vì sao ta thường đánh giá sai xác suất và rủi ro.",
    "Experiments on intuition and reasoning reveal why we often misjudge probability and risk.",
  ],
  [
    "Tara kể lại hành trình từ vùng núi Idaho đến giảng đường đại học và những xung đột với gia đình khi cô tự chọn con đường học tập.",
    "Tara Westover recounts her journey from the mountains of Idaho to university and the family conflicts that arise as she chooses her own education.",
  ],
  [
    "Paul Atreides đến hành tinh sa mạc Arrakis, nơi quyền kiểm soát nguồn hương dược quyết định vận mệnh các gia tộc.",
    "Paul Atreides arrives on Arrakis, a desert planet where control of a rare spice shapes the fate of powerful families.",
  ],
  [
    "Winston Smith sửa lại tư liệu lịch sử cho chính quyền nhưng âm thầm ghi nhật ký để giữ lấy ký ức của mình.",
    "Winston Smith rewrites historical records for the government while keeping a secret diary to preserve his own memories.",
  ],
  [
    "Bilbo rời căn nhà ấm áp cùng mười ba người lùn đi tìm kho báu do rồng Smaug canh giữ.",
    "Bilbo leaves his comfortable home with thirteen dwarves to seek a treasure guarded by the dragon Smaug.",
  ],
  [
    "Hari Seldon dự đoán đế chế Ngân Hà sụp đổ và tập hợp các nhà khoa học để gìn giữ tri thức.",
    "Hari Seldon foresees the fall of the Galactic Empire and gathers scientists to preserve human knowledge.",
  ],
  [
    "Trong năm học đầu tiên tại Hogwarts, Harry cùng Ron và Hermione lần theo bí mật phía sau cánh cửa bị cấm.",
    "During their first year at Hogwarts, Harry, Ron and Hermione investigate the secret behind a forbidden door.",
  ],
  [
    "Tác giả hướng dẫn cách thay đổi môi trường và chia nhỏ hành động để duy trì một thói quen mỗi ngày.",
    "James Clear shows how to change your surroundings and break goals into small daily actions that build lasting habits.",
  ],
  [
    "Qua lời kể của Nick, những bữa tiệc xa hoa của Gatsby dần hé lộ khát vọng tìm lại tình yêu trong quá khứ.",
    "Through Nick’s eyes, Gatsby’s lavish parties slowly reveal his longing to recapture a love from the past.",
  ],
  [
    "Các ví dụ về mô hình dữ liệu, iterator và lập trình bất đồng bộ minh họa cách viết Python tự nhiên và hiệu quả.",
    "Examples of Python’s data model, iterators and asynchronous programming illustrate how to write idiomatic, maintainable code.",
  ],
  [
    "Hình minh họa và bài tập nhỏ giải thích tìm kiếm nhị phân, đệ quy, bảng băm và đường đi ngắn nhất.",
    "Illustrations and short exercises explain binary search, recursion, hash tables and shortest paths.",
  ],
]);

export function bookDescription(value) {
  return descriptions.get(value) ?? value;
}
