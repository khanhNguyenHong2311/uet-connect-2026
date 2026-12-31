// Câu hỏi mẫu. Duyệt nội dung trước khi công bố sự kiện.
export const questions = [
  {
    id: 'bits', prompt: 'Một byte bằng bao nhiêu bit?',
    choices: ['2 bit', '4 bit', '8 bit', '16 bit'], correctIndex: 2,
    success: 'Đúng rồi! BYTE bước qua thân cây.', miss: 'Brrr… BYTE cần thêm chút phép tính!', hint: 'Hai mũ ba.',
  },
  {
    id: 'deadline', prompt: 'Trong meme sinh viên, thứ gì càng đến gần càng khiến cả nhóm thức khuya?',
    choices: ['Giờ ăn trưa', 'Deadline', 'Kỳ nghỉ hè', 'Chuyến xe buýt'], correctIndex: 1,
    success: 'Chuẩn! BYTE leo lên đồi tuyết.', miss: 'Chắc thứ đó chưa đủ sức kéo cả nhóm dậy!', hint: 'Hạn cuối để nộp bài.',
  },
  {
    id: 'uet', prompt: 'UET là tên viết tắt của trường nào?',
    choices: ['Trường Đại học Ngoại ngữ', 'Trường Đại học Kinh tế', 'Trường Đại học Giáo dục', 'Trường Đại học Công nghệ'], correctIndex: 3,
    success: 'Chính xác! BYTE nhảy qua suối băng.', miss: 'Suýt đúng đường về trường rồi!', hint: 'Nhìn kỹ chữ “T” trong UET.',
  },
  {
    id: 'riddle', prompt: 'Cái gì có nhiều phím mà chẳng mở được ổ khóa nào?',
    choices: ['Bàn phím', 'Chùm chìa khóa', 'Ổ khóa', 'Cánh cửa'], correctIndex: 0,
    success: 'Đúng! BYTE chạy qua cầu gỗ.', miss: 'Ổ khóa vẫn im re. Thử lại nào!', hint: 'Bạn có thể dùng nó để gõ chữ.',
  },
  {
    id: 'fire', prompt: 'Ánh sáng ấm áp nào đang chờ BYTE ở cuối đường?',
    choices: ['Đèn pin', 'Đèn lồng', 'Lửa trại', 'Màn hình máy tính'], correctIndex: 2,
    success: 'Đúng rồi! Chỉ còn một đoạn dốc thôi.', miss: 'BYTE vẫn lạnh cóng. Nhìn kỹ phía trước nhé!', hint: 'Nơi mọi người có thể quây quần sưởi ấm.',
  },
]
