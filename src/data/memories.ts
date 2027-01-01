import photo594964777 from '../assets/memories/2025-594964777.webp'
import photo597834198 from '../assets/memories/2025-597834198.webp'
import photo481025021 from '../assets/memories/2024-481025021.webp'
import photo481664565 from '../assets/memories/2024-481664565.webp'
import photo594966643 from '../assets/memories/2025-594966643.webp'
import photo596811336 from '../assets/memories/2025-596811336.webp'
import photo482085330 from '../assets/memories/2024-482085330.webp'
import photo481919843 from '../assets/memories/2024-481919843.webp'
import photo481232492 from '../assets/memories/2024-481232492.webp'
import photo481274667 from '../assets/memories/2024-481274667.webp'
import photo482057208 from '../assets/memories/2024-482057208.webp'
import photo482068031 from '../assets/memories/2024-482068031.webp'
import photo596048968 from '../assets/memories/2025-596048968.webp'
import photo596426078 from '../assets/memories/2025-596426078.webp'
import photo596390323 from '../assets/memories/2025-596390323.webp'
import photo597395602 from '../assets/memories/2025-597395602.webp'
import photo596450514 from '../assets/memories/2025-596450514.webp'
import photo481265178 from '../assets/memories/2024-481265178.webp'
import photo597592269 from '../assets/memories/2025-597592269.webp'
import photo596074371 from '../assets/memories/2025-596074371.webp'
import photo481818683 from '../assets/memories/2024-481818683.webp'
import photo481309149 from '../assets/memories/2024-481309149.webp'
import photo483487928 from '../assets/memories/2024-483487928.webp'
import photo481257464 from '../assets/memories/2024-481257464.webp'
import photo597350949 from '../assets/memories/2025-597350949.webp'
import photo596819501 from '../assets/memories/2025-596819501.webp'
import photo481217967 from '../assets/memories/2024-481217967.webp'
import photo481270320 from '../assets/memories/2024-481270320.webp'

export interface MemoryPhoto {
  src: string
  label: string
  alt: string
  year: string
  ratio?: number
}

interface MemoryChapter {
  title: string
  theme: 'frost' | 'dusk' | 'night'
  description: string
  photos: MemoryPhoto[]
  layout?: 'paired' | 'feature'
}

export const memories: MemoryChapter[] = [
  {
    title: "Gặp gỡ", theme: "frost", layout: 'paired',
    description: "Check-in và gặp bạn bè trong ngày hội.",
    photos: [
      { src: photo594964777, label: "Check-in tại gian FIT", alt: "Sinh viên check-in tại gian FIT", year: "2025" },
      { src: photo597834198, label: "Sinh viên tham dự ngày hội", alt: "Sinh viên tham dự ngày hội", year: "2025" },
      { src: photo481025021, label: "Ảnh nhóm tại ngày hội", alt: "Sinh viên chụp ảnh nhóm ngoài sân", year: "2024" },
      { src: photo481664565, label: "Sinh viên ở sân hội", alt: "Sinh viên tập trung hai bên sân hội", year: "2024" },
    ],
  },
  {
    title: "Qua gian trại", theme: "frost",
    description: "Đi một vòng qua gian FIT, xem mô hình và cách các bạn trang trí gian trại.",
    photos: [
      { src: photo481919843, label: "Gian trại 2024", alt: "Sinh viên tham quan gian trại FIT năm 2024", year: "2024" },
      { src: photo596811336, label: "Mô hình tại gian trại", alt: "Mô hình do sinh viên trưng bày", year: "2025", ratio: 960 / 1440 },
      { src: photo482085330, label: "Bảng hiệu gian trại 2024", alt: "Bảng hiệu gian trại FIT năm 2024", year: "2024" },
      { src: photo594966643, label: "Bảng tên khoa", alt: "Bảng tên Khoa Công nghệ thông tin tại gian trại", year: "2025" },
    ],
  },
  {
    title: "Thử sức", theme: "frost",
    description: "Thi lập trình, chơi mini game, kéo co và xem sản phẩm sinh viên.",
    photos: [
      { src: photo481232492, label: "Thử thách lập trình", alt: "Sinh viên tham gia thử thách lập trình tại gian trại", year: "2024" },
      { src: photo481274667, label: "Kéo co", alt: "Sinh viên thi kéo co", year: "2024", ratio: 960 / 1440 },
      { src: photo482057208, label: "Mini game tại gian trại", alt: "Dụng cụ mini game và phần quà tại gian trại", year: "2024" },
      { src: photo482068031, label: "Sản phẩm trưng bày", alt: "Sản phẩm sinh viên trưng bày tại gian trại", year: "2024" },
    ],
  },
  {
    title: "Chấm điểm", theme: "dusk",
    description: "Các thầy cô ghé từng gian để nghe giới thiệu và chấm điểm.",
    photos: [
      { src: photo596048968, label: "Chấm điểm gian FIT", alt: "Thầy cô thăm và chấm điểm gian FIT", year: "2025" },
      { src: photo596426078, label: "Thầy cô đi thăm gian", alt: "Các thầy trong buổi tham quan và chấm điểm gian trại", year: "2025", ratio: 960 / 1440 },
      { src: photo596390323, label: "Trao đổi khi chấm điểm", alt: "Thầy cô và sinh viên trao đổi trong buổi chấm điểm", year: "2025", ratio: 960 / 1440 },
    ],
  },
  {
    title: "Gắn kết", theme: "dusk",
    description: "Sau khi chấm điểm, cả nhóm tập trung chụp ảnh lưu niệm trước gian trại.",
    photos: [
      { src: photo597395602, label: "Tập thể FIT 2025", alt: "Tập thể FIT chụp ảnh trước gian trại năm 2025", year: "2025" },
      { src: photo596450514, label: "Cùng tập trung", alt: "Sinh viên tập trung trước gian trại", year: "2025", ratio: 960 / 1440 },
      { src: photo481265178, label: "Tập thể FIT 2024", alt: "Tập thể FIT chụp ảnh trước gian trại năm 2024", year: "2024" },
    ],
  },
  {
    title: "Dấu ấn", theme: "dusk", layout: 'feature',
    description: "Tuyên dương Sinh viên 5 tốt và tổng kết công tác Đoàn khoa.",
    photos: [
      { src: photo597592269, label: "Trao giấy tuyên dương Sinh viên 5 tốt", alt: "Trao giấy tuyên dương Sinh viên 5 tốt trên sân khấu", year: "2025" },
      { src: photo596074371, label: "Tổng kết công tác Đoàn", alt: "Các đại diện trên sân khấu trong phần tổng kết công tác Đoàn khoa", year: "2025" },
      { src: photo481818683, label: "Khán giả trước sân khấu", alt: "Sinh viên theo dõi chương trình trước sân khấu", year: "2024", ratio: 2 / 3 },
    ],
  },
  {
    title: "Bùng cháy", theme: "night",
    description: "Các tiết mục văn nghệ nối nhau trên sân khấu, bên dưới là tiếng cổ vũ của sinh viên.",
    photos: [
      { src: photo481309149, label: "Tiết mục nhảy", alt: "Tiết mục nhảy trong đêm văn nghệ", year: "2024" },
      { src: photo483487928, label: "Đồng diễn", alt: "Tiết mục đồng diễn trên sân khấu", year: "2024" },
      { src: photo481257464, label: "Cổ vũ", alt: "Sinh viên giơ cờ cổ vũ các tiết mục", year: "2024" },
      { src: photo597350949, label: "Cờ các đội", alt: "Các đội mang cờ lên sân khấu đêm hội", year: "2025" },
    ],
  },
  {
    title: "Chung một khung hình", theme: "night",
    description: "Những tấm ảnh tập thể sau đêm văn nghệ.",
    photos: [
      { src: photo596819501, label: "Tập thể năm 2025", alt: "Ảnh tập thể đêm hội UET Connect 2025", year: "2025" },
      { src: photo481217967, label: "Tập thể năm 2024", alt: "Ảnh tập thể trên sân khấu đêm hội UET Connect 2024", year: "2024" },
      { src: photo481270320, label: "Lưu niệm sau đêm hội", alt: "Nhóm sinh viên cầm hoa chụp ảnh sau đêm văn nghệ", year: "2024" },
    ],
  },
]
