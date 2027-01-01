export const questionBank = [
  {
    id: 'connect-tradition',
    prompt: 'UET Connect là hoạt động nào của Trường Đại học Công nghệ?',
    choices: ['Hội trại sinh viên', 'Hội chợ việc làm', 'Giải thể thao', 'Hội thảo khoa học'],
    correctIndex: 0,
  },
  {
    id: 'connect-organizer',
    prompt: 'Đơn vị nào tổ chức ngày hội Tự hào sinh viên UET năm 2025?',
    choices: ['Hội Cựu sinh viên', 'Công đoàn trường', 'Đoàn Thanh niên và Hội Sinh viên', 'Hội đồng trường'],
    correctIndex: 2,
  },
  {
    id: 'connect-anniversary',
    prompt: 'UET Connect 2024 diễn ra dịp kỷ niệm bao nhiêu năm thành lập trường?',
    choices: ['15 năm', '20 năm', '25 năm', '30 năm'],
    correctIndex: 1,
  },
  {
    id: 'connect-tug-of-war',
    prompt: 'Ở UET Connect 2025, các đội tranh tài trong trò chơi dân gian nào?',
    choices: ['Ô ăn quan', 'Cướp cờ', 'Nhảy bao bố', 'Kéo co'],
    correctIndex: 3,
  },
  {
    id: 'connect-makerthon',
    prompt: 'Trong chung kết UET Makerthon 2025, xe của các đội phải vượt qua thử thách nào?',
    choices: ['Một mê cung', 'Một cầu treo', 'Một đường hầm', 'Một dốc cát'],
    correctIndex: 0,
  },
  {
    id: 'connect-clubs',
    prompt: 'Sự kiện nào dành cho các câu lạc bộ diễn ra cùng UET Connect 2025?',
    choices: ['UET Open Day', 'UET Career Day', 'UET Clubs’ Day', 'UET Sports Day'],
    correctIndex: 2,
  },
  {
    id: 'connect-venue',
    prompt: 'Ngày 7/12/2025, sinh viên đến đâu để tham dự UET Connect?',
    choices: ['Công viên Cầu Giấy', 'Quảng trường ĐHQGHN', 'Sân vận động Mỹ Đình', 'Phố đi bộ Hồ Gươm'],
    correctIndex: 1,
  },
  {
    id: 'fit-mission',
    prompt: 'Trong câu chuyện của gian trại FIT tại UET Connect 2026, bạn có nhiệm vụ gì?',
    choices: ['Khám phá hành tinh mới', 'Truy tìm kho báu', 'Giải mã tín hiệu vũ trụ', 'Giải cứu nhân loại khỏi AI'],
    correctIndex: 3,
  },
  {
    id: 'connect-student-award',
    prompt: 'Danh hiệu sinh viên nào được tuyên dương trong ngày hội UET Connect 2025?',
    choices: ['Sinh viên 5 tốt', 'Thanh niên tiên tiến', 'Gương mặt trẻ tiêu biểu', 'Sao tháng Giêng'],
    correctIndex: 0,
  },
  {
    id: 'fit-name',
    prompt: 'Tại UET, FIT là viết tắt của cụm từ nào?',
    choices: ['Faculty of Internet Technology', 'Faculty of Industrial Technology', 'Faculty of Information Technology', 'Faculty of Information Theory'],
    correctIndex: 2,
  },
]

export function createQuestionRun(randomCount: number) {
  const pool = [...questionBank]
  const count = Math.min(randomCount, pool.length)
  // Partial Fisher–Yates draws one distinct question per stage.
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    const drawn = pool[j]
    pool[j] = pool[i]
    pool[i] = drawn
  }
  return pool.slice(0, count)
}
