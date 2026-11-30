# Rà soát thuyết minh di sản 360° Lý Nhân

Lời dẫn dành cho khách tham quan, dựa trên sáu mặt ảnh của từng cảnh. Tên hiển thị và vật mốc dùng để đối chiếu được ghi trong bảng kiểm định ảnh. [Kiểm định 18 cảnh](scene-audit.md)

## Nội dung 18 lời dẫn

Thời lượng dưới đây là số giây đọc dự kiến ở tốc độ chuẩn, ước tính từ độ dài và nhịp ngắt câu. Thời lượng khi phát bản thu lấy từ tệp âm thanh. Mỗi cảnh có lời dẫn riêng. Có thể đọc toàn văn và chỉnh sửa tại [js/narration-data.js](../js/narration-data.js).

| Scene ID | Nhóm | Trọng tâm lời dẫn | Giây dự kiến |
|---|---|---|---:|
| `0-01_bentrong` | Hành lang và nội thất | Bảng công đức, nhịp cột gỗ và ánh sáng vào gian từ sân. | 25 |
| `1-01_toancanh` | Tổng quan di tích | Bố cục sân gạch quanh cột cờ, dãy nhà gỗ dưới mái ngói, dãy cột sáng màu, cổng và lối đi. | 46 |
| `2-02_bentrong` | Hành lang và nội thất | Lối hẹp giữa vách và cột, hốc vòm có tượng, gốm hoa lam và mái để lộ ngói. | 24 |
| `3-03_bentrong` | Không gian thờ tự | Ban thờ khung chạm ánh vàng, tượng đặt trên bệ và khoảng nền gạch dọc cửa gỗ. | 35 |
| `4-04_san` | Không gian sân | Bậc đá lên hiên, lư hương và đèn đá, ô cửa tròn cùng khoảng cây và tượng qua sân. | 36 |
| `5-05_san` | Không gian sân | Hàng cau sát hiên, các nếp nhà quanh khoảng sân và kiến trúc nhỏ có mái cong. | 23 |
| `6-06_san` | Không gian sân | Bể non bộ viền gạch hai màu, tán cây, chậu cây và lối gạch vòng quanh bể. | 24 |
| `7-07_san` | Không gian sân | Pho tượng trắng dưới tán cây, lư chạm nổi, đèn đá và lối gạch hẹp. | 22 |
| `8-08_cong` | Cổng và lối đi | Chỗ chuyển từ sân gạch sang lối bê tông, ghế cạnh trụ và mặt nước sau thành thấp. | 23 |
| `9-09_cong` | Cổng và lối đi | Lối có hai thành thấp, vòm, hai tầng mái cong và cửa mở theo trục đường. | 32 |
| `10-10_cong` | Cổng và lối đi | Hai mảng chữ lớn và chậu trắng bên vòm, bờ rào sắt sát sân gạch. | 22 |
| `11-11_bentrong` | Hành lang và nội thất | Mặt trống hình sao gần cửa mở, khung gỗ đỏ có đầu rồng chạm màu vàng. | 24 |
| `12-12_bentrong` | Hành lang và nội thất | Chiêng có núm tròn, cột gỗ, lối dọc vách và ô cửa có song. | 23 |
| `13-13_bentrong` | Không gian thờ tự | Ban thờ trên bệ gạch nâu, ba bát hương và khoảng hẹp cạnh cột sơn đỏ. | 24 |
| `14-14_bentrong` | Không gian thờ tự | Ban thờ chạm màu vàng trên nền đỏ, bát hương, chân đèn và vách gỗ. | 24 |
| `15-15_bentrong` | Không gian thờ tự | Trục lọng vàng, chiếu xanh, bàn phủ vải vàng và kết cấu gỗ bao quanh. | 35 |
| `16-16_bentrong` | Không gian thờ tự | Đôi bình hoa lam, tượng chim và đồ cán dài đặt trên giá gỗ đỏ. | 24 |
| `17-17_bentrong` | Hành lang và nội thất | Gian có mái mở ra sân, cột tròn, cửa gỗ và đầu xà chạm khắc. | 24 |

Lời dẫn cảnh 9 tập trung vào lối tiếp cận và hình dáng mái cổng. Cảnh 10 kể về mặt cổng có hai chữ lớn và mối liên hệ với sân gạch. Cảnh 15 giới thiệu bố cục gian thờ. Cảnh 16 mô tả vật dụng nhìn rõ khi đến gần bàn. Các chi tiết này giúp hai lượt nghe ở cùng khu vực bổ sung cho nhau.

## Dữ liệu lịch sử cần bổ sung

- Xác nhận tên chính thức của từng công trình, từng gian thờ và đối tượng thờ từ hồ sơ hoặc đơn vị quản lý.
- Đối chiếu tư liệu về năm dựng, các mốc trùng tu, niên đại của từng hạng mục và văn bản xếp hạng di tích.
- Chụp ảnh rõ chữ để phiên đọc và xác minh nội dung hoành phi, câu đối, chữ ở cổng và bảng công đức.
- Đối chiếu sổ kiểm kê hiện vật để xác nhận tên, chất liệu, công dụng và nguồn gốc của từng đồ thờ, nhạc khí và khung gỗ chạm.

## Tích hợp bản thu MP3

1. Đặt tệp MP3 đã được duyệt trong thư mục `audio/` ở gốc website, ví dụ `audio/1-01_toancanh.mp3`.
2. Tìm đúng Scene ID trong `js/narration-data.js` và đổi `audioSrc: null` thành `audioSrc: 'audio/1-01_toancanh.mp3'`. Giữ `duration` là thời lượng dự kiến phục vụ chế độ đọc bằng giọng máy.
3. Mở tour qua HTTP, vào cảnh tương ứng và phát bản thu. Kiểm tra thời lượng từ bản thu, thanh tua, âm lượng, tốc độ, dừng và phát lại. Chuyển cảnh trong khi đang phát để xác nhận âm thanh cũ dừng.
4. Với một cảnh có `audioSrc: null`, kiểm tra lại lời đọc và thông báo khi thiết bị thiếu giọng tiếng Việt. Cài giọng tiếng Việt trên thiết bị nếu trình duyệt chưa có giọng phù hợp.

## Cập nhật nội dung

- Sửa `name` theo Scene ID trong `data.js` khi tên đã được duyệt. `NARRATION_DATA.title` lấy từ cùng trường này. Giữ Scene ID ổn định để tiếp tục khớp với thư mục ảnh và mũi tên.
- Cập nhật `group`, `script`, `audioSrc` hoặc `duration` trong bản ghi tương ứng. Đọc thử lời dẫn ở tốc độ chuẩn, so lại với ảnh và làm mới bản thu khi lời đọc thay đổi.
- Giữ mỗi cảnh một bản ghi thuyết minh. Khi bàn giao, đối chiếu lại 18 mã, tên hiển thị, nhóm, nội dung và đường dẫn của các tệp MP3 đã đưa vào sử dụng.

## Giao diện và tích hợp

- Bảng **Thuyết minh di sản** mở từ nút tai nghe trong Module 4. Bảng hiển thị tên cảnh, chủ đề, trạng thái phát và lời dẫn có thể mở để đọc. Các nút phát, tạm dừng, tiếp tục, dừng và phát lại dùng chung một bộ phát với cài đặt âm lượng, tốc độ và tự đọc khi đổi cảnh.
- Mặc định bảng thu gọn và tự đọc tắt. Trên màn hình hẹp, bảng nhường chỗ khi khách mở menu. Có thể đóng bảng bằng nút thu gọn hoặc Escape và quay focus về nút tai nghe. Thiết lập giảm chuyển động của hệ điều hành được áp dụng cho bảng.
- MP3 hiện thời lượng đo từ bản thu và chỉ cho tua khi trình duyệt báo có thể tua. Giọng máy hiện thời lượng ước tính ở tốc độ chuẩn. Thay đổi âm lượng và tốc độ áp dụng ngay với MP3 và từ đoạn đọc kế tiếp với giọng máy. Trình duyệt thiếu giọng Việt cục bộ sẽ hiện hướng dẫn và vẫn cho đọc toàn văn.
- Bộ phát đồng bộ qua `sceneChange` và các API `tourViewer`, `tourScenes`. Cấu hình MP3 cũ `TOUR_NARRATION_BY_SCENE` và `TOUR_NARRATION_DEFAULT` vẫn được đọc. Ưu tiên bản thu riêng được đặt ở `audioSrc`.

## Kết quả nghiệm thu

Kiểm thử trên HTTP cục bộ bằng Edge, ở 1440 × 900, 390 × 844 và 320 × 568 CSS pixel. Các ảnh kiểm thử nằm trong thư mục `kiem-thu-360` ở thư mục cha của checkout.

Để kiểm tra lại trên máy có Python, chạy `python -m http.server 8765 --bind 127.0.0.1` từ thư mục gốc của website rồi mở địa chỉ `http://127.0.0.1:8765/` trong trình duyệt.

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Tải website, ảnh và dữ liệu | **PASS** | 18 cảnh mở được từ menu và đều tải ô ảnh. Qua các luồng đã chạy, không ghi nhận ngoại lệ JavaScript. Trình duyệt có yêu cầu tự động đến `favicon.ico` và nhận 404 vì checkout thiếu biểu tượng này. |
| ID, tên, nhóm, lời dẫn | **PASS** | 18 ID duy nhất, 18 bản ghi đúng sáu trường, đủ năm nhóm, 18 lời dẫn riêng và thời lượng 22–46 giây. Đã đối chiếu tên ở cả hai danh sách cảnh, tiêu đề lõi, bảng thuyết minh và các tooltip qua nút mũi tên. Nội dung được rà soát với ảnh tại từng vị trí. |
| Chuyển cảnh và đồ thị mũi tên | **PASS** | 39 lượt nhấp trong Edge, mỗi lượt mở đúng ID được cấu hình và cập nhật thuyết minh. Từ mỗi cảnh có đường đến cả 18 cảnh. Đã kiểm tra riêng vị trí đặt và bấm hai chiều của cặp mới 17 ↔ 11. |
| Vị trí vật lý của một số mũi tên cũ | **FAIL** | Có mũi tên nằm trên cửa đóng, chậu cây, bồn đá hoặc mép ban thờ. Các hướng cần kiểm tra thêm và khả năng nhầm đích 16 → 11 với 16 → 12 được ghi trong [kiểm định 18 cảnh](scene-audit.md). |
| Phát, tạm dừng, tiếp tục, dừng, phát lại | **PASS** | MP3 mẫu cục bộ do bộ kiểm thử cung cấp được Edge giải mã với thời lượng 9,383 giây. Giọng Microsoft An `vi-VN` cục bộ phát và phản hồi tạm dừng, tiếp tục qua API SpeechSynthesis thực của Edge. |
| Thay đổi cảnh và tự đọc | **PASS** | Mở trang không tự phát. Bật tự đọc rồi chuyển cảnh phát đúng mục mới. Tắt tự đọc, chuyển từ MP3 sang cảnh khác bằng mũi tên và thấy bộ phát quay về trạng thái sẵn sàng. Đã xác nhận giọng cũ dừng khi chuyển sang bản MP3. Mô phỏng bổ sung kiểm tra đổi cảnh liên tục, callback đến muộn và `pagehide`. |
| Thời lượng, tua, âm lượng và tốc độ | **PASS** | Kiểm tra tua MP3 đến giây thứ 4, đồng bộ âm lượng và tốc độ từ UI. Giọng máy chỉ hiện thời lượng ước tính. Mô phỏng xác nhận cài đặt giọng máy có hiệu lực ở đoạn đọc kế tiếp. |
| Lỗi và giới hạn trình duyệt | **PASS** | MP3 lỗi chuyển sang giọng Việt cục bộ. Mô phỏng trong Edge các trường hợp thiếu API, thiếu giọng Việt và bị chặn phát. Thông báo hiện đúng và lời dẫn vẫn đọc được. |
| Bố cục và điều khiển | **PASS** | Kiểm tra khung bảng, menu, nút thông tin và thanh công cụ không chồng trên desktop. Kiểm thử hai kích thước mobile, thu gọn, Escape, tìm kiếm không dấu, chuyển cảnh, menu nhường chỗ và focus. Đã thử popup, tab bản đồ, thư viện, nút toàn màn hình, tự xoay và ẩn/hiện giao diện. |
| Giọng và bản thu trên thiết bị bàn giao | **CHƯA KIỂM THỬ** | Chưa có MP3 thuyết minh của dự án. Kiểm tra lại chất lượng phát nghe, phát âm tiếng Việt và thao tác chạm trên máy của đơn vị tiếp nhận. |
| Phạm vi Git | **PASS** | `git diff --check` đạt. Kiểm tra tĩnh xác nhận 18 Scene ID và giá trị của 37 cạnh cũ giữ đúng theo dữ liệu ban đầu. |

Tệp mới gồm `docs/scene-audit.md`, `docs/narration-review.md`, `js/narration-data.js` và `js/narration-player.js`. Tệp chỉnh sửa gồm `data.js`, `index.html`, `js/menu.js`, `js/controls.js` và `css/controls.css`.

Khi nghiệm thu tại chỗ, mở một cảnh có bản thu đã duyệt và một cảnh dùng giọng máy. Nghe hết lời dẫn ở tốc độ chuẩn, thử tạm dừng và chuyển cảnh khi đang đọc. Đối chiếu tên trên mũi tên, sau đó đi theo cả hai hướng 17 ↔ 11 để xác nhận lối qua sân được phép tiếp cận.
