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
    prompt: 'UET Connect 2024 có giải thi đấu trò chơi dân gian nào?',
    choices: ['Ô ăn quan', 'Cướp cờ', 'Nhảy bao bố', 'Kéo co'],
    correctIndex: 3,
  },
  {
    id: 'connect-makerthon',
    prompt: 'Trong chung kết UET Makerthon 2024, xe của các đội phải vượt qua thử thách nào?',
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
    prompt: 'UET Connect 2024 diễn ra tại địa chỉ nào ở Hà Nội?',
    choices: ['1 Đại Cồ Việt', '144 Xuân Thủy', '334 Nguyễn Trãi', '136 Xuân Thủy'],
    correctIndex: 1,
  },
  {
    id: 'connect-theme',
    prompt: 'Chủ đề UET Connect 2024 là “Road to Home – Back to …”. Từ còn thiếu là gì?',
    choices: ['Dreams', 'Campus', 'Friends', 'Memories'],
    correctIndex: 3,
  },
  {
    id: 'connect-student-award',
    prompt: 'Danh hiệu sinh viên nào được tuyên dương trong ngày hội UET Connect 2025?',
    choices: ['Sinh viên 5 tốt', 'Thanh niên tiên tiến', 'Gương mặt trẻ tiêu biểu', 'Sao tháng Giêng'],
    correctIndex: 0,
  },
  {
    id: 'connect-quiz',
    prompt: 'Ban tổ chức UET Connect 2024 chọn nền tảng nào để chơi đố vui?',
    choices: ['Quizizz', 'Mentimeter', 'Kahoot!', 'Socrative'],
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
