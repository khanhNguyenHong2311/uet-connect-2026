# BYTE — Hành trình tìm lại hơi ấm

Trải nghiệm tương tác cho hội trại UET Connect. BYTE tỉnh dậy giữa bão tuyết, vượt qua năm chặng bằng cách trả lời câu hỏi, rồi khám phá tám chương ký ức trước khi đến lời mời hội trại. Hộp quà đỏ là vật phẩm trong câu chuyện.

## Chạy trên máy

Dùng Node.js 22.12 trở lên.

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite in ra trong terminal. Âm thanh mặc định bật. Nếu trình duyệt yêu cầu thao tác trước khi phát video có tiếng, bấm **Chạm để bắt đầu**. Nút loa giữ lựa chọn giữa các cảnh.

## Build và triển khai

```sh
npm run build
npm run preview
```

Thư mục `dist/` chứa toàn bộ website tĩnh, bao gồm video, ảnh và font. Cấu hình Vite dùng đường dẫn tương đối để phục vụ từ tên miền gốc hoặc thư mục con. Trên Vercel, chọn Vite, dùng lệnh `npm run build` và đặt Output Directory là `dist`. Trên GitHub Pages, build trong quy trình CI rồi tải `dist/` làm Pages artifact. Thư mục `BYTE-AI-kit/` cần có mặt khi build vì chứa MP4 gốc.

## Nội dung và tài nguyên

| Nội dung | Nơi chỉnh sửa |
| --- | --- |
| Tên, thời gian, địa điểm, key visual và logo | [`src/data/eventConfig.ts`](src/data/eventConfig.ts). Import file hình trong cấu hình trước khi gán. |
| Ngân hàng câu hỏi và đáp án UET Connect 2026 | [`src/data/questions.ts`](src/data/questions.ts). Mỗi lượt rút ngẫu nhiên 5 câu khác nhau trong 10 câu. |
| Tên chương, mô tả và ảnh recap | [`src/data/memories.ts`](src/data/memories.ts). Thêm ảnh mới vào `src/assets/` rồi import vào danh sách. |
| Video, poster và tài nguyên gameplay | [`src/data/assets.ts`](src/data/assets.ts). Hai hướng của intro dùng `BYTE-GiftIntro` và cú twist dùng ba bản `BYTE-Gift` từ kit (dọc, ngang 16:9 và ngang 1910×1006). |
| Tuyến đi, điểm neo chân và nhịp từng chặng | [`src/data/checkpoints.ts`](src/data/checkpoints.ts). Dữ liệu được chuyển từ bản thử trong kit và hiệu chỉnh theo mặt đường. |

Phần ký ức dùng 24 ảnh từ hai thư mục ảnh Khoa Công nghệ thông tin năm 2024 và 2025. Tám chương theo thứ tự gặp gỡ, tham quan gian trại, trò chơi, chấm điểm, ảnh tập thể, tuyên dương, văn nghệ và ảnh đêm hội. Bố cục dùng ba khung ảnh xếp nghiêng và phần chữ căn giữa, theo phiên bản 3571cc3. Mỗi hoạt động có một trang riêng trong timeline. Người xem có thể mở từng tấm để xem lớn. Nút lời mời xuất hiện ở chương cuối. [Bảng phân loại 83 ảnh nguồn](docs/phan-loai-anh-uet-connect.csv) ghi hoạt động nhìn thấy và chương được chọn.

Màn cuối là thư mời dự hội trại với thời gian, địa điểm và hai nút Chia sẻ, Chơi lại.

## Quyết định triển khai

- Năm chặng dùng ảnh địa hình liên tục và cùng hệ tọa độ với BYTE và đốm lửa. Bảng 96 khung hình từ cùng một sprite mô tả dáng đứng, lấy đà, chạy, nhảy và đặt chân dừng. Đùi và cẳng chân xoay quanh khớp với chiều dài cố định, giữ nguyên kích thước bàn chân. Khăn giữ dáng bay ngang và đung đưa theo nhịp chạy. Ở suối băng, BYTE bật từ một chân, vượt suối theo một cung rồi tiếp đất bằng chân bên kia trước khi thu bước. Camera giữ kích thước khung cảnh khi câu hỏi đổi. Có thể tạo lại bảng khung hình bằng `python scripts/render-byte-motion.py` với Pillow.
- Sau câu 5, BYTE dừng cạnh đốm lửa. Người chơi bấm **Mở hộp quà** để mở đoạn phim cú twist. Khi video lỗi, màn hình hiện ảnh BYTE nhìn hai bàn tay trống cùng nút thử lại và tiếp tục.
- Video phủ kín vùng hiển thị và khôi phục thời điểm phát khi đổi nguồn. Cú twist dùng bản dọc ở màn hình portrait, bản ngang thường ở landscape dưới 11:6 và bản 1910×1006 ở landscape từ 11:6 trở lên. Chế độ giảm chuyển động cho phép chủ động phát hoặc bỏ qua phim.
- Website chuẩn bị ảnh gameplay trong lúc mở đầu. Ảnh ký ức được tải khi mở từng chương. Mỗi cảnh chỉ tải MP4 phù hợp với hướng màn hình. Các MP4 gốc khoảng 6–9 MB mỗi bản.
- Toàn bộ trải nghiệm chạy phía trình duyệt. Trên màn hình hỗ trợ, nút chia sẻ mở bảng chia sẻ của thiết bị. Nếu tính năng này vắng mặt, website thử sao chép liên kết và có ô chọn liên kết thủ công.

## Kiểm thử

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

Có thể đặt `PLAYWRIGHT_CHANNEL=msedge` để dùng Microsoft Edge đã cài. Đặt `BYTE_SCREENSHOTS` thành đường dẫn đầu ra để lưu ảnh các cảnh. Bộ kiểm thử chạy bản production từ thư mục con `/byte/`.

Các kịch bản bao gồm autoplay, phát khi autoplay bị chặn, trả lời sai rồi thử lại, chống nhấn liên tiếp, đủ năm chặng, xoay màn hình giữa cảnh, ảnh xem lớn và vuốt, reveal, sao chép liên kết, chơi lại, mất MP4 và 11 kích thước màn hình. Kiểm thử mobile dùng viewport và cảm ứng mô phỏng từ Playwright.
