import checkIn from '../assets/fb24-15.webp'
import friends from '../assets/fb24-16.webp'
import cosplay from '../assets/fb25-30.webp'
import gateway from '../assets/fb25-02.webp'
import tugOfWar from '../assets/fb24-07.webp'
import games from '../assets/fb25-27.webp'
import stage from '../assets/fb25-46.webp'
import performance from '../assets/fb25-41.webp'
import gala from '../assets/fb24-36.webp'

export interface MemoryPhoto {
  src: string
  alt: string
  year: string
  position?: string
}

export const memories = [
  {
    title: 'Gặp gỡ', theme: 'frost',
    description: 'Một nụ cười, một tấm ảnh. Có những tình bạn bắt đầu đơn giản như thế.',
    photos: [
      { src: checkIn, alt: 'Nữ sinh tạo dáng với khung check-in', year: '2024', position: '50% 38%' },
      { src: friends, alt: 'Hai bạn nữ trò chuyện, ghi lại kỷ niệm', year: '2024', position: '49% 42%' },
      { src: cosplay, alt: 'Nhóm sinh viên cosplay tại gian JAPIT', year: '2025' },
    ] satisfies MemoryPhoto[],
  },
  {
    title: 'Gắn kết', theme: 'dusk',
    description: 'Từ những gian trại đến sân kéo co, ai cũng có một phần trong ngày hội.',
    photos: [
      { src: gateway, alt: 'Cổng chào và toàn cảnh hội trại', year: '2025' },
      { src: tugOfWar, alt: 'Các đội kéo co cùng sinh viên cổ vũ', year: '2024' },
      { src: games, alt: 'Trò chơi vận động trước gian Galaxy', year: '2025' },
    ] satisfies MemoryPhoto[],
  },
  {
    title: 'Bùng cháy', theme: 'night',
    description: 'Khi sân khấu lên đèn, cả hội trại cùng reo hò dưới một bầu trời.',
    photos: [
      { src: stage, alt: 'Sân khấu gala rực ánh đèn đỏ', year: '2025' },
      { src: performance, alt: 'Các nữ sinh biểu diễn trong đêm gala', year: '2025' },
      { src: gala, alt: 'Sinh viên cùng cờ các đơn vị trong đêm gala', year: '2024' },
    ] satisfies MemoryPhoto[],
  },
]
