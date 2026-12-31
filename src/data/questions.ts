export const questionBank = [
  // Meme nội bộ UET
  {
    id: 'stem-payment',
    prompt: 'Bao giờ học bổng STEM giải ngân?',
    choices: ['Hôm nay', 'Ngày mai', 'Khi tốt nghiệp', 'Sắp rồi em nhé'],
    correctIndex: 3,
  },
  {
    id: 'stem-k70-cn9',
    prompt: 'K70 CN9 có được học bổng STEM không?',
    choices: ['Có', 'Không', 'Đang xem xét', 'Hãy để thời gian trả lời'],
    correctIndex: 3,
  },
  {
    id: 'uet',
    prompt: 'UET là viết tắt của trường đại học nào?',
    choices: ['Đại học Em Thông Cảm', 'Đại học Bách khoa', 'Đại học Công nghệ', 'Đại học Giáo dục'],
    correctIndex: 2,
  },
  {
    id: 'exam-prep',
    prompt: 'Khi nào sinh viên UET bắt đầu ôn thi?',
    choices: ['Đầu học kỳ', 'Trước một tháng', 'Trước một tuần', 'Khi đứa cùng phòng bắt đầu học'],
    correctIndex: 3,
  },
  {
    id: 'graduates-2022',
    prompt: 'Trong số sinh viên UET tốt nghiệp năm 2022, tỉ lệ nữ khoảng bao nhiêu?',
    choices: ['1%', '0%', '11%', '36%'],
    correctIndex: 2,
  },
  // Truyền thống UET Connect
  {
    id: 'connect-tradition',
    prompt: 'UET Connect là hoạt động truyền thống nào của trường?',
    choices: ['Hội trại', 'Giải đấu Esports', 'Cuộc thi lập trình', 'Hội nghị tuyển dụng'],
    correctIndex: 0,
  },
  {
    id: 'connect-organizer',
    prompt: 'Đơn vị nào tổ chức ngày hội truyền thống UET Connect?',
    choices: ['Đoàn trường Đại học Công nghệ', 'Hội những người chờ học bổng STEM', 'Ban quản lý ký túc xá', 'Hội sinh viên ngủ quên tiết 1'],
    correctIndex: 0,
  },
  {
    id: 'connect-frequency',
    prompt: 'UET Connect được tổ chức với tần suất nào?',
    choices: ['Hằng tháng', 'Hằng năm', 'Bốn năm một lần', 'Khi nào STEM giải ngân'],
    correctIndex: 1,
  },
  {
    id: 'connect-2024',
    prompt: 'UET Connect 2024 diễn ra nhân dịp kỷ niệm bao nhiêu năm thành lập trường?',
    choices: ['10 năm', '15 năm', '20 năm', '30 năm'],
    correctIndex: 2,
  },
]

export const finalQuestion = {
  id: 'byte-goal',
  prompt: 'Thứ gì đang đợi BYTE ở phía trước?',
  choices: ['Học bổng STEM', 'GPA 4.0', 'iPhone 18 Pro Max', 'Một người yêu trước Tết'],
  correctIndex: 2,
}

export function createQuestionRun(randomCount: number) {
  const pool = [...questionBank]
  const count = Math.min(randomCount, pool.length)
  // Partial Fisher–Yates draws a distinct question for each opening stage.
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    const drawn = pool[j]
    pool[j] = pool[i]
    pool[i] = drawn
  }
  return [...pool.slice(0, count), finalQuestion]
}
