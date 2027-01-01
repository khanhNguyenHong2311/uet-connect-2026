export const questionBank = [
  {
    id: 'connect-tradition',
    prompt: 'UET Connect là hoạt động nào của Trường Đại học Công nghệ?',
    choices: ['Hội trại sinh viên', 'Hội chợ việc làm', 'Giải thể thao', 'Hội thảo khoa học'],
    correctIndex: 0,
  },
  {
    id: 'connect-organizer',
    prompt: 'Hai tổ chức nào phối hợp tổ chức UET Connect 2025?',
    choices: ['Hội Cựu sinh viên', 'Công đoàn trường', 'Đoàn Thanh niên và Hội Sinh viên trường', 'Hội đồng trường'],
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
    prompt: 'Bộ ảnh UET Connect 2024 ghi lại trận đấu nào trước khu trại?',
    choices: ['Nhảy dây', 'Đua tiếp sức', 'Nhảy bao bố', 'Kéo co'],
    correctIndex: 3,
  },
  {
    id: 'connect-makerthon',
    prompt: 'Ở UET Connect 2024, xe dự thi UET Makerthon phải tìm đường qua đâu?',
    choices: ['Một mê cung', 'Một cầu treo', 'Một đường hầm', 'Một dốc cát'],
    correctIndex: 0,
  },
  {
    id: 'connect-clubs',
    prompt: 'Ngày hội câu lạc bộ nào diễn ra cùng UET Connect 2025?',
    choices: ['UET Open Day', 'UET Career Day', 'UET Clubs’ Day', 'UET Sports Day'],
    correctIndex: 2,
  },
  {
    id: 'connect-japit',
    prompt: 'Bộ ảnh UET Connect 2025 ghi lại hoạt động nào tại gian JAPIT?',
    choices: ['Kịch câm', 'Cosplay', 'Múa rối', 'Hát chèo'],
    correctIndex: 1,
  },
  {
    id: 'connect-agriculture',
    prompt: 'Gian trại Khoa Công nghệ Nông nghiệp tại UET Connect 2025 giới thiệu mô hình gì?',
    choices: ['Nhà máy tự động', 'Đô thị thông minh', 'Xe tự hành', 'Nông nghiệp thông minh'],
    correctIndex: 3,
  },
  {
    id: 'connect-student-award',
    prompt: 'Danh hiệu sinh viên nào được tuyên dương trong ngày hội UET Connect 2025?',
    choices: ['Sinh viên 5 tốt', 'Thanh niên tiên tiến', 'Gương mặt trẻ tiêu biểu', 'Sao tháng Giêng'],
    correctIndex: 0,
  },
]

export const finalQuestion = {
  id: 'connect-gala',
  prompt: 'Hoạt động nào khuấy động sân khấu đêm gala UET Connect?',
  choices: ['Bài báo khoa học', 'Đồ án tốt nghiệp', 'Tiết mục văn nghệ', 'Bản thiết kế trại'],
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
