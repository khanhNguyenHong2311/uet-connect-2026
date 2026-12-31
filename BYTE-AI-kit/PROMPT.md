# Prompt triển khai website BYTE – Hành trình tìm lại hơi ấm

Hãy đọc trọn tài liệu, kiểm tra các asset đi kèm và triển khai một website có thể chạy được. Làm trực tiếp trong repo được giao. Bắt đầu bằng việc kiểm tra README, AGENTS.md, package.json, lệnh build và git status. Giữ thay đổi của các thành viên khác. Tận dụng stack hiện có. Nếu repo trống, dùng Vite, React, TypeScript và CSS. Dùng requestAnimationFrame hoặc thư viện chuyển động đã cài. Đừng dừng ở đề xuất kiến trúc. Tự chạy, kiểm thử, sửa lỗi và báo rõ phần chưa kiểm chứng. Không tự push, deploy hoặc ghi đè công việc của người khác.

## Trải nghiệm cần đạt

Đây là website truyền thông hội trại Trường Công nghệ Thông tin cho sinh viên Việt Nam. Người chơi nhìn qua mắt gấu BYTE giữa bão tuyết, phát hiện chiếc iPhone vàng cạnh lửa rồi giúp BYTE đi qua năm chặng. Điện thoại là vật phẩm hư cấu trong câu chuyện. Tránh mọi lời hứa trao thưởng ngoài đời, biểu mẫu nhận quà hoặc yêu cầu đăng nhập. Giữ bất ngờ về hội trại đến cuối. Dùng tiếng Việt tự nhiên, hài nhẹ, mỗi lần chỉ một chỉ dẫn ngắn. Thời lượng dự kiến khoảng một phút. Người xem tự quyết định thời gian đọc ảnh và trả lời.

Điểm chốt: trả lời đúng để DI CHUYỂN. Không có sói, trận chiến, thanh máu, đếm giờ, điểm số, tự chạy tới đích hay cuộn để vượt câu. Mỗi đáp án đúng chỉ mở một chặng. Mỗi chặng có chuyển động riêng. Đường đi liên tục trên tuyết và cảm giác khoảng cách quan trọng hơn các hiệu ứng.

## Tệp nguồn và trách nhiệm

- trail.png là nền ngang 1672 × 941 đã có cây, núi, tuyết, lòng suối, cầu và khoảng trắng dưới để đặt quiz. Không có nhân vật và câu hỏi. Không làm thay đổi tỉ lệ. Đừng dùng ảnh chụp cả giao diện để thay cho nút HTML.
- byte.png là một tư thế BYTE nhìn phải, PNG alpha 1536 × 1024 có khoảng trống quanh nhân vật. Không tự cắt khoảng trong suốt nếu chưa hiệu chỉnh điểm neo.
- goal.png là một PNG alpha 1617 × 973 chứa cả iPhone và lửa. Chỉ đặt một lần. Thêm ánh lửa nhịp nhẹ bằng radial-gradient và vài hạt sáng. Không vẽ thêm điện thoại. Tạo hit area HTML trong suốt có nhãn “Nhặt điện thoại”, chỉ hoạt động khi đến đích.
- phone.png và reaction.png là hai tranh minh họa chuyển cảnh. Dùng làm ảnh dự phòng khi video gặp lỗi. Không dùng làm background của quiz.
- route.js chứa tọa độ đã ước lượng theo phần trăm của toàn ảnh. index.html là bản thử vị trí, mở trực tiếp để hiểu chuyển động. Giữ một bản thử riêng nếu dùng lại index.html làm entry point. Các nút “Qua chặng tiếp” và “Về đầu” không xuất hiện ở bản chính.
- video/BYTE-V4-wide.mp4 và video/BYTE-V4-tall.mp4 là intro 8 giây. video/BYTE-02-wide.mp4 và video/BYTE-02-tall.mp4 là đoạn nhặt máy 8 giây. Bản ngang 1920 × 1080, dọc 1080 × 1920. Giữ âm thanh có sẵn, không cần chèn nhạc. Video đã có chuyển cảnh, chữ và minh họa. Không chèn chữ trùng.
- Tách asset public và component theo quy ước dự án. Không hotlink, không phụ thuộc API key. Dùng đường dẫn tương thích khi host dưới thư mục con. Chú ý hoa thường của file trên Linux.
- Chưa có ảnh thật các năm, logo, bộ nhận diện, lịch, địa điểm hoặc link đăng ký chính thức. Tạo một file cấu hình duy nhất để thay các nội dung đó. Không tự công bố thông tin hay dùng link giả. Nếu thiếu ảnh, dùng các tranh sẵn có với nhãn “Ảnh minh họa” trong chế độ demo; tránh lặp cùng ảnh thành nhiều kỷ niệm. Nếu thiếu URL, ẩn nút đăng ký và hiển thị lời nhắn “Thông tin đăng ký sẽ được cập nhật”. Không hiển thị placeholder kỹ thuật cho khách.

## Luồng và quy tắc trạng thái

Dùng trạng thái intro → quiz → moving → quiz (hoặc arrived sau lần thứ năm) → pickup → memories → reveal. Gợi ý lưu phase, completed, selected, feedback, muted, memoryIndex. completed là số chặng đã tới nơi, nguyên từ 0 đến 5. Câu hiện hành là questions[completed] khi completed < 5. Dọn listener, timeout và animation khi thoát cảnh. Chặn sự kiện cũ khi chơi lại.

1. Intro. Phủ kín khung nhìn, tự phát muted playsinline. Nút “Bật tiếng” nhỏ, “Bỏ qua” dễ chạm, cho phép tạm dừng và tiếp tục. Nếu play() bị từ chối, hiện “Chạm để bắt đầu”. Sau ended hoặc skip, chuyển qua màn đen khoảng 200 ms rồi hiện đường tuyết. Bảo đảm chỉ chuyển một lần kể cả khi skip sát ended. Khi tải lỗi, cho thử lại hoặc tiếp tục. Không để treo màn hình đen.
2. Quiz. BYTE ở đầu đường, màn hình trên có gấu và đích. Dưới là “Câu 1 / 5”, câu hỏi, bốn nút A–D. Có thể gợi ý lần đầu “Trả lời đúng để BYTE tiến lên”. Câu hỏi luôn nằm ngoài lớp camera di chuyển.
3. Nếu sai, giữ nguyên vị trí và câu. Gấu khẽ rùng mình, đánh dấu đáp án đã thử bằng biểu tượng và chữ. Thông báo một câu ngắn, ví dụ “Brrr… thử lại nhé!”. Sau hai lần sai ở cùng câu thì thêm gợi ý. Không phạt thời gian. Xóa feedback khi đổi câu.
4. Nếu đúng, đặt khóa đồng bộ ngay từ lần nhấn đầu, vô hiệu hóa cả bốn nút cả chuột, phím và cảm ứng. Hiện “Đúng rồi!” trong khoảng 250 ms, chuyển BYTE theo đường định sẵn trong 0,9–1,5 giây. Kết thúc tại đúng stops[completed+1] rồi mới tăng completed một lần, mở câu kế tiếp. Không dùng hai timer cạnh tranh. Nếu render lại, resize hay tab mất focus vẫn giữ trạng thái.
5. Khi tới chặng 5, bỏ bảng câu hỏi, ánh lửa hắt lên tuyết. Hướng sự chú ý sang điện thoại, cho bấm vùng máy hoặc nút “Nhặt điện thoại”. Kích hoạt video 2 đúng một lần theo thao tác người chơi, giữ lựa chọn âm thanh.
6. Pickup. BYTE ôm iPhone, máy tan thành hạt vàng và hiện “404 — iPhone Not Found”. Chữ nằm trong video. Khi hết hoặc bỏ qua, dùng ánh vàng ngắn chuyển sang ký ức. Khi MP4 lỗi dùng phone.png rồi reaction.png, cho phép tiếp tục bằng nút rõ ràng. Không bắt người chơi làm lại quiz.
7. Ký ức. Ba nhóm theo chủ đề, có thể trộn năm. Gặp gỡ gồm ảnh check-in và bạn bè. Gắn kết gồm dựng trại và trò chơi. Bùng cháy gồm sân khấu và khán giả. Nền lần lượt tuyết trắng, hoàng hôn, đêm cực quang. Dùng khung ảnh giấy sáng nhẹ bay lên từ lửa. Hiển thị 1–3 ảnh mỗi lần. Bấm ảnh để xem lớn, vuốt hoặc bấm nút Trước/Tiếp để chuyển, Esc để đóng. Trả focus cho ảnh vừa chọn. Có lối đến màn cuối. Không thêm quiz hoặc chướng ngại mới.
8. Reveal. Gợi lại một lần chớp mắt rồi hiện key visual nếu có, tên, thời gian, địa điểm và CTA theo dữ liệu thật. Nếu thiếu key visual, dùng nền núi có lớp sáng cực quang nhẹ. Câu kết “Bắc Cực đã đủ lạnh rồi. Còn thiếu bạn để nơi này ấm lên.” Có Chơi lại để reset toàn bộ hành trình. Chia sẻ chỉ khi bấm, ưu tiên Web Share, fallback sao chép URL trang đang mở qua HTTPS. Không bật chia sẻ tự động.

## Tọa độ, chuyển động và camera

Dùng đúng route.js làm nguồn dữ liệu duy nhất. Nếu chuyển sang TypeScript, export dữ liệu thay vì duy trì hai danh sách. Trục x tăng sang phải, y xuống dưới. Với vùng ảnh thực rộng W, cao H, vị trí chân là (W*x/100,H*y/100). Lớp ảnh, gấu và đích phải dùng cùng một hệ tọa độ. Ban đầu byte.png rộng 14% W, transform translate(-49%,-92%). goal.png rộng 11% W, translate(-50%,-92%). Dùng wrapper ngoài định vị; wrapper trong làm nảy, xoay và đổi tỉ lệ để không mất neo chân.

| Sau câu | Chuyển động | Điểm chân dự kiến (%) |
| --- | --- | --- |
| Bắt đầu | Đứng trên tuyết bên trái | 9,51 |
| 1 | Chạy qua thân cây phủ tuyết | 29,46 |
| 2 | Trèo gò tuyết rồi hạ xuống mép suối | 42,49 |
| 3 | Nhảy qua đá giữa dòng, hạ chân từng nhịp | 57,51 |
| 4 | Bước qua cầu gỗ, đi hơi thấp ở giữa cầu | 74,51 |
| 5 | Leo dốc rồi dừng bên trái iPhone | 86,40 |

Tâm cụm lửa ở 93,40. Đối chiếu bằng mắt với trail.png và sửa mốc nếu chân bị chìm hoặc lơ lửng. Nội suy theo độ dài đoạn, dùng cung nhảy y -= 4*h*u*(1-u) trên đoạn cần nhảy với u từ 0 đến 1. Đừng để gấu bay xuyên mặt cầu. Sprite chỉ có một tư thế. Nhịp lên xuống nhẹ và dấu chân mờ giúp tạo cảm giác đi bộ. Không lật ngược gấu hoặc biến dạng mạnh. Đừng làm rung toàn bộ nền. Dừng hiệu ứng khi tài liệu bị ẩn. Với reduced-motion, chuyển trực tiếp sang điểm đến, tắt hạt tuyết, cho bỏ qua video.

## Thiết kế responsive

Ưu tiên trắng tuyết, xanh băng nhạt và chữ xanh mực #102E51. Ánh cam vàng chỉ tập trung ở đích. Cảnh sáng, thoáng, không bảng xanh đậm, không khung băng dày, không thanh máu, không menu dashboard. Hạn chế chữ đè lên địa hình. Các gợi ý là HTML đọc được. Dùng font sans hỗ trợ dấu Việt, fallback system-ui.

- Desktop ngang: ưu tiên thấy cả tuyến. Cảnh chiếm khoảng 60–68% chiều cao, phần tuyết trắng hòa vào quiz. Bốn đáp án một hàng khi đủ rộng, tự chuyển 2 × 2 nếu nội dung dài.
- Điện thoại dọc: không ép xoay máy. Giữ kích thước gấu dễ nhìn. Có thể mở cảnh toàn tuyến ngắn trước khi camera bám gấu. Hiển thị khoảng 40–60% chiều rộng đường tại một thời điểm. Dịch camera theo gấu, giới hạn 0 đến W trừ chiều rộng viewport. Camera phải trượt đến tận cùng bên phải khi hoàn thành. Đáp án một cột hoặc 2 × 2 trên màn thấp. Không kéo giãn ảnh. Không cho trượt trang ngang. Dùng min-height 100dvh, fallback 100vh, safe-area. Khi phóng chữ cho phép cuộn dọc vùng nội dung để không mất đáp án.
- Màn ngang thấp: chia cảnh và quiz thành hai vùng nếu cần. Dùng ResizeObserver, không reset câu hỏi khi đổi hướng. Giữ nút ít nhất 44 × 44 CSS px. Có focus rõ, dùng button thật, aria-live cho phản hồi và phím 1–4 khi quiz đang mở.
- Video: chỉ tải hướng phù hợp. Khi đổi hướng giữa video, lưu currentTime, trạng thái play/pause và muted. Chờ loadedmetadata của nguồn mới rồi seek, khôi phục phát nếu trước đó đang phát. Hủy listener cũ khi xoay liên tiếp. Cho phép giữ nguồn nếu sắp kết thúc. Kiểm tra không cắt chữ 404 trên điện thoại quá dài. Dùng contain + nền mờ cùng tông khi cover gây mất chữ. Không tải cả bốn MP4 ngay đầu. Chuẩn bị video 2 khi gần đến đích.

## Bộ câu hỏi demo có thể thay thế
Mỗi item dùng id, prompt, choices[4], correctIndex tính từ 0 và hint. Đặt trong file dữ liệu, không rải trong component. Đây là ví dụ thử tính năng, cần duyệt trước khi đăng.

1. Một byte bằng bao nhiêu bit? | 2 bit | 4 bit | 8 bit | 16 bit | đúng 2 | Gợi ý “Hai mũ ba.”
2. Hệ nhị phân dùng hai chữ số nào? | 0 và 1 | 1 và 2 | 2 và 3 | 0 và 9 | đúng 0 | Gợi ý “Tắt và bật.”
3. Mã HTTP nào thường xuất hiện khi không tìm thấy trang? | 200 | 301 | 500 | 404 | đúng 3 | Gợi ý “Bắt đầu và kết thúc bằng 4.”
4. BYTE đang đeo khăn màu gì? | Xanh | Đỏ | Tím | Vàng | đúng 1 | Gợi ý “Nhìn chiếc khăn đang bay.”
5. Thứ gì đang phát sáng cạnh chiếc điện thoại? | Đèn pin | Đèn lồng | Lửa trại | Màn hình máy tính | đúng 2 | Gợi ý “Có thể dùng để sưởi ấm.”

## Nghiệm thu

Chạy build, kiểm thử logic và mở trang trên trình duyệt nếu khả dụng. Thử 360×800, 390×844, 768×1024, 844×390, 1366×768 và 1920×1080. Kiểm tra sai hai lần rồi đúng, double tap, giữ phím, đổi hướng khi di chuyển, bỏ qua sát cuối video, chặn autoplay, mất file MP4, thiếu ảnh thật, chơi lại. Xác minh mỗi lần đúng chỉ qua một chặng, đủ 5 mới hiện nhặt máy, không mất trạng thái, không có lỗi console, không có liên kết đăng ký giả. Bàn giao lệnh chạy local, cách build, đường dẫn cấu hình, nơi thay ảnh, thông tin còn thiếu và giới hạn kiểm thử. Nêu rõ phần nào mới mô phỏng.
