export const questionBank = [
  {
    id: 'connect-tradition',
    prompt: 'UET Connect là hoạt động truyền thống nào của sinh viên UET?',
    choices: ['Hội trại sinh viên', 'Hội chợ việc làm', 'Giải thể thao', 'Hội thảo khoa học'],
    correctIndex: 0,
  },
  {
    id: 'uet-name',
    prompt: 'UET là tên viết tắt của trường nào tại ĐHQGHN?',
    choices: ['Trường Đại học Kinh tế', 'Trường Đại học Giáo dục', 'Trường Đại học Công nghệ', 'Trường Đại học Ngoại ngữ'],
    correctIndex: 2,
  },
  {
    id: 'connect-anniversary',
    prompt: 'UET Connect 2024 đánh dấu bao nhiêu năm thành lập Trường Đại học Công nghệ?',
    choices: ['15 năm', '20 năm', '25 năm', '30 năm'],
    correctIndex: 1,
  },
  {
    id: 'fit-channel',
    prompt: 'Muốn theo dõi tin hội trại của FIT, bạn tìm fanpage nào?',
    choices: ['Tuổi trẻ Khoa Cơ học kỹ thuật', 'Tuổi trẻ Khoa Vật lý kỹ thuật', 'Tuổi trẻ Khoa Điện tử Viễn thông', 'Tuổi trẻ Khoa Công nghệ thông tin'],
    correctIndex: 3,
  },
  {
    id: 'connect-makerthon',
    prompt: 'Cuộc thi nào tại ngày hội từng thử thách các đội điều khiển xe qua mê cung?',
    choices: ['UET Makerthon', 'UET Code Camp', 'UET Clubs’ Day', 'UET Job Fair'],
    correctIndex: 0,
  },
  {
    id: 'connect-clubs',
    prompt: 'Đến UET Connect để tìm câu lạc bộ hợp với mình, bạn ghé sự kiện nào?',
    choices: ['UET Open Day', 'UET Career Day', 'UET Clubs’ Day', 'UET Sports Day'],
    correctIndex: 2,
  },
  {
    id: 'uet-campus',
    prompt: 'Đến cơ sở UET ở Cầu Giấy, bạn tìm địa chỉ nào?',
    choices: ['1 Đại Cồ Việt', '144 Xuân Thủy', '334 Nguyễn Trãi', '136 Xuân Thủy'],
    correctIndex: 1,
  },
  {
    id: 'fit-message',
    prompt: 'Điền tiếp thông điệp của FIT tại UET Connect 2026: “Chạm băng để…”',
    choices: ['Tỏa sáng', 'Vươn xa', 'Bứt phá', 'Bật lửa'],
    correctIndex: 3,
  },
  {
    id: 'fit-history',
    prompt: 'Trước khi thuộc UET, Khoa Công nghệ Thông tin được thành lập tại trường nào?',
    choices: ['Trường Đại học Bách khoa Hà Nội', 'Trường Đại học Khoa học Tự nhiên', 'Trường Đại học Sư phạm Hà Nội', 'Trường Đại học Kinh tế Quốc dân'],
    correctIndex: 1,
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
