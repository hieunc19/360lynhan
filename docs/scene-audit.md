# Kiểm định 18 cảnh tham quan 360° Lý Nhân

## Phạm vi và căn cứ

- Đã xem đủ 18 ảnh `preview.jpg`, toàn bộ sáu mặt cubemap ở cấp 1 và các mặt chọn lọc ghép từ các ô cấp 2–3. Các chữ `f`, `r`, `b`, `l`, `u`, `d` trong tài liệu là ký hiệu mặt ảnh theo Marzipano. Chúng không biểu thị phương hướng địa lý.
- Đã đối chiếu `APP_DATA.scenes`, 18 mục danh sách gốc trong HTML, nguồn dữ liệu của menu mới và thư mục ảnh. Có 18 ID duy nhất, đủ 2.286 tệp JPEG được dùng, gồm 18 ảnh xem trước và 2.268 ô ảnh cấp 1–3. Ba thư mục ngoài danh sách hiện hành chứa ảnh trùng SHA-256 với cảnh đang dùng tại cả 127 đường dẫn tương ứng. Chúng được ghi nhận để bảo trì và không cần đưa vào danh sách tham quan.

  | Thư mục ngoài danh sách | Cảnh có bộ ảnh trùng |
  |---|---|
  | `0-01_congvao` | `10-10_cong` |
  | `1-03_khuanvien` | `9-09_cong` |
  | `2-02_toancanh` | `8-08_cong` |

- Trạng thái trước khi triển khai có sửa đổi đang làm ở `js/menu.js`. `js/narration-data.js`, `js/narration-player.js`, thư mục `audio` và thư mục `docs` chưa có trong checkout. Vì vậy, thiếu thuyết minh là thiếu nguồn dữ liệu tại thời điểm kiểm kê. Các kịch bản hiện hành và căn cứ đối chiếu nằm trong [bản duyệt thuyết minh](narration-review.md).
- HTML/CSS/JavaScript tĩnh tải Marzipano và `APP_DATA` trước `index.js`. Lõi tạo nguồn ảnh theo ID, hiển thị tên theo `scene.data.name` và đặt tooltip theo tên cảnh đích. Menu, header, popup và controls lấy trạng thái hoặc gọi các API công khai của tour. Bộ thuyết minh dùng sự kiện `sceneChange` và tra ID qua đối tượng cảnh Marzipano.

## Đối chiếu ảnh và tên cảnh

“Tên hiện tại” ghi tên trong menu trước kiểm định. Các số rút gọn là phần số đầu của Scene ID. Cột “Cảnh có thể đi tới” ghi các đích có mũi tên trực tiếp, với chữ **mới** đánh dấu hai đích được bổ sung. Đây là các đích của đồ thị ứng dụng. Mức độ tin cậy trong cột cuối đánh giá việc nhận diện không gian và tên mô tả. Những quan hệ còn cần đối chiếu được nêu rõ trong bảng và bên dưới.

| Scene ID | Tên hiện tại | Không gian mắt thấy | Vật mốc nhận diện | Cảnh cùng khu vực | Cảnh có thể đi tới | Tên đề xuất | Mức độ tin cậy |
|---|---|---|---|---|---|---|---|
| `0-01_bentrong` | Hành lang chính | Gian có mái, một phía mở ra khoảng sân hẹp | Bảng công đức đen vàng bệ hồng, cột tròn, nền gạch đỏ và xà chạm | 17, cùng dãy cột và bảng | 17 | Gian cột gỗ cạnh bảng công đức | Đã xác nhận |
| `1-01_toancanh` | Toàn cảnh di tích | Sân gạch ngoài trời rộng, nhìn được mặt công trình và đường dọc rìa sân | Cột cờ, chậu cây, mái ngói sẫm có trang trí bờ nóc, dãy nhà cột sáng | 10, thấy cùng sân từ mép đường | 10, 17 | Toàn cảnh sân gạch | Đã xác nhận |
| `2-02_bentrong` | Hành lang nội | Lối hẹp trong gian có các ban thờ, nằm giữa cột và vách sáng màu | Tượng sơn thếp trong hốc, bình men lam, nền gạch đỏ, cửa có ánh sáng ở cuối lối | 3, khả năng cao dựa trên đồ thờ và khung cửa | 3 | Lối hẹp cạnh ban thờ | Đã xác nhận |
| `3-03_bentrong` | Không gian thờ tự | Gian đặt ban thờ, có khoảng đi dọc hàng cửa gỗ | Khung chạm ánh vàng, cột gỗ chân đá, bàn thờ hai bên và chuông treo | 2, khả năng cao. Cửa tiếp cận từ sân 4 theo mũi tên đang có | 2, 4 | Gian thờ sau cửa gỗ | Đã xác nhận |
| `4-04_san` | Sân trước | Khoảng sân gạch sát một dãy thềm đá và nhìn ngang khuôn viên | Lư đá, đôi đèn đá, hai cửa sổ tròn, đèn lồng và cây tán rộng | 5, 6, 7, cùng sân gạch và cụm cây | 3, 5 | Sân trước bậc đá | Đã xác nhận |
| `5-05_san` | Sân trong | Khoảng sân giữa các dãy nhà lợp ngói | Ba thân cau, thềm đá, đèn lồng, kiến trúc nhỏ có mái cong | 4, 6, 7, cùng sân và các mặt công trình | 4, 6 | Sân bên hàng cau | Đã xác nhận |
| `6-06_san` | Góc nhìn sân phía trong | Sân gạch tiếp giáp bể đá và cụm vườn | Cụm đá nổi giữa nước, viền gạch, chậu cây và tán cây | 4, 5, 7, cùng sân. 8 tiếp giáp ở đoạn đổi nền | 5, 7, 8 | Sân cạnh bể non bộ | Đã xác nhận |
| `7-07_san` | Góc nhìn sân phụ | Lối gạch ngắn trong cụm cây xanh ở sân | Tượng sáng màu, lư và đèn đá, dãy chậu cây | 4, 5, 6, cùng sân. Tượng có thể nhận ra từ 4 | 4, 6 | Vườn tượng đá | Đã xác nhận |
| `8-08_cong` | Cổng di tích | Điểm tiếp giáp sân gạch và lối bê tông, nhìn được cổng ở xa | Đường nối hai nền, tường thấp hai bên lối, hàng cây | 6, 7 ở đầu sân. 9 trên cùng lối bê tông | 6, 7, 9 | Lối lát bê tông cạnh sân | Đã xác nhận |
| `9-09_cong` | Lối ra cổng | Đoạn đường bê tông tiếp cận một cổng có vòm | Hai tầng mái cong, cửa mở, tường thấp dọc lối | 8 trên cùng lối. 10 ở mặt kia cổng | 8, 10 | Lối dẫn qua cổng hai mái | Đã xác nhận |
| `10-10_cong` | Lối vào di tích | Cổng vòm nhìn từ phía sát sân gạch rộng | Hai tầng mái, chữ lớn hai bên vòm, hai chậu sáng màu, hàng rào sắt | 9 ở mặt kia cổng. 1 ở sân kề bên | 1, 9 | Cổng hai mái cạnh sân gạch | Đã xác nhận |
| `11-11_bentrong` | Không gian bên trong | Gian gỗ, cạnh lối mở ra sân hẹp, có đồ gỗ sơn thếp | Trống mặt hoa văn sao, cửa số 11, cột mộc. Qua cửa thấy bảng công đức của 0 và 17 | 12, 15, 16 trong cùng nhà. 0, 17 ở dãy đối diện qua sân | 15, **17 (mới)** | Gian cạnh trống hoa văn sao | Đã xác nhận |
| `12-12_bentrong` | Không gian nội góc khác | Gian gỗ có lối dọc vách và cửa sổ, cạnh đồ gỗ chạm | Chiêng tối màu có núm giữa, khung gỗ đầu chạm và trống ở xa | 11, 15, 16, cùng nhà, khác vị trí đứng | 15 | Gian cạnh chiếc chiêng | Đã xác nhận |
| `13-13_bentrong` | Không gian thờ tự phía sau | Khoảng đứng hẹp giữa hai cụm đồ thờ | Bệ cao ốp gạch nâu, đồ thờ mặt trên, mảng chạm đỏ vàng phía đối diện | 14, 15, khả năng cao thuộc vùng các gian thờ nối qua lối hẹp | 14 | Ban thờ trên bệ cao | Đã xác nhận |
| `14-14_bentrong` | Không gian thờ tự góc nhìn | Góc sát vách gỗ và ban thờ, lối đi hẹp | Mặt chạm đỏ vàng, bát hương, đèn kim loại, các tấm vách tối | 13, 15, khả năng cao theo lối và đồ thờ trong ảnh | 13, 15 | Ban thờ bên vách gỗ | Đã xác nhận |
| `15-15_bentrong` | Gian thờ chính | Gian giữa, nhìn dọc lối lát gạch về phía ban thờ có khung đỏ vàng | Đôi lọng vàng, thảm xanh, bàn phủ vàng, hai bình men lam và hàng cột | 11, 12, 16, cùng nhà. 16 gần bàn hơn trên cùng trục | 11, 12, 14, 16 | Gian thờ có lọng vàng | Đã xác nhận |
| `16-16_bentrong` | Gian thờ chính góc nhìn | Vị trí gần bàn thờ, nhìn được cụm đồ thờ và lối đi giữa các cột | Hai bình xanh trắng, khăn vàng, thảm xanh, giá đồ sơn thếp | 11, 12, 15, cùng nhà. Cùng ban thờ với 15 | 11, 12, 14, 15 | Ban thờ và đôi bình lam | Đã xác nhận |
| `17-17_bentrong` | Cổng vào di tích | Hiên có hàng cột và mái gỗ mở ra khoảng sân giữa hai dãy | Hàng cột trên chân đá, xà chạm, cửa gỗ, chậu cây và bảng công đức ở đầu hiên | 0, cùng hiên. 11 ở dãy đối diện qua sân | 0, 1, **11 (mới)** | Hiên cột gỗ mở ra sân | Đã xác nhận |

Các tên thay đổi dựa trên vật mốc ở từng hàng. Cảnh 17 có mái che kéo dài, nhiều nhịp cột và một mặt mở ra sân hẹp. Cụm cửa gỗ ở phía kia của hiên cũng xuất hiện trong ngữ cảnh dãy nhà. Các dấu hiệu đó xác định đây là hiên chuyển tiếp. Dạng cổng vòm hai mái được quan sát trực tiếp ở cảnh 9–10.

## Đối chiếu vị trí chụp

- Cảnh 0 và 17 cho thấy cùng bảng công đức, xà gỗ và hiên. Bảng chiếm phần lớn mặt `f` ở 0, còn mặt `l` ở 17 thấy bảng ở cuối hàng cột. Đây là hai vị trí trong cùng dãy hiên.
- Cảnh 4–7 là các vị trí khác nhau trong cùng khu sân. Cụm tượng và cây ở 7 cũng hiện trong 4, còn bể non bộ phân biệt vị trí 6. Cảnh 8 nằm tại chỗ đổi từ gạch sân sang đường bê tông.
- Cảnh 9 và 10 nằm ở hai phía của cùng cổng. Dạng vòm, mái cong chồng tầng và phần lối bê tông nhìn xuyên cửa giúp đối chiếu hai mặt.
- Cảnh 15 và 16 cùng nhìn vào một cụm thờ từ các vị trí khác nhau dọc thảm xanh. Cảnh 11 và 12 nhìn vào hai gian bên của cùng nội thất. Trống hoa văn sao, cửa mở và cửa sổ là vật mốc giúp đối chiếu. Với 13–14, ảnh cho thấy lối hẹp và khung ban thờ riêng. Vị trí chính xác của từng ngưỡng so với trục 15 cần sơ đồ mặt bằng.
- Cảnh 11 thuộc dãy gian thờ đối diện hiên 0–17. Trống, bộ cửa và bảng công đức nhìn xuyên qua cửa làm rõ quan hệ giữa hai dãy. Có khoảng sân ngắn và ngưỡng gỗ giữa hai vị trí.
- Chưa xác nhận có cặp nào đặt máy tại đúng một điểm rồi chỉ đổi góc nhìn. Các cặp trên có biến đổi vị trí tương đối giữa cột, cửa và hiện vật.

## Kết nối hotspot trước và sau

Trước khi chỉnh sửa, có 37 cạnh có hướng. Tất cả đích tồn tại và đủ bốn trường `yaw`, `pitch`, `rotation`, `target`. Từ cảnh 0 hoặc 1 có thể đến 12 cảnh kể cả điểm xuất phát. Cụm 11–16 có 6 cảnh thông nhau và tách khỏi cụm còn lại.

```mermaid
flowchart LR
  subgraph A["Cụm 12 cảnh"]
    n0["0"] <--> n17["17"] <--> n1["1"] <--> n10["10"] <--> n9["9"] <--> n8["8"] <--> n6["6"] <--> n5["5"] <--> n4["4"] <--> n3["3"] <--> n2["2"]
    n6 <--> n7["7"]
    n7 --> n4
    n8 --> n7
  end
  subgraph B["Cụm 6 cảnh"]
    n11["11"] <--> n15["15"] <--> n12["12"]
    n15 <--> n16["16"]
    n15 <--> n14["14"] <--> n13["13"]
    n16 --> n11
    n16 --> n12
    n16 --> n14
  end
```

Sau khi bổ sung hai cạnh, 39 mũi tên tạo thành một nhóm 18 cảnh có đường đi và quay lại. Hai khối trong sơ đồ dưới tương ứng với các cạnh bên trong ở sơ đồ trên.

```mermaid
flowchart LR
  main["Cụm 0–10, 17"] --- n17["17 · Hiên cột gỗ mở ra sân"]
  n17 <--> n11["11 · Gian cạnh trống hoa văn sao"]
  n11 --- inner["Cụm 11–16"]
```

Các cạnh cũ chỉ có một mũi tên trực tiếp đều có đường quay lại gián tiếp.

| Chiều hiện có | Đường quay lại theo đồ thị |
|---|---|
| 7 → 4 | 4 → 5 → 6 → 7 |
| 8 → 7 | 7 → 6 → 8 |
| 16 → 14 | 14 → 15 → 16 |
| 16 → 11 | 11 → 15 → 16 |
| 16 → 12 | 12 → 15 → 16 |

### Điểm đặt cũ cần rà soát tại chỗ

Đã chiếu tọa độ cả 37 mũi tên gốc lên các mặt cubemap. Đã kiểm tra lại tám hướng đáng chú ý trong Edge/Marzipano. Các điểm đặt dưới đây cần đối chiếu với lối đi thực tế trước khi điều chỉnh tọa độ hoặc đích.

| Chiều | Quan sát trong ảnh |
|---|---|
| 3 → 4 | Tâm mũi tên nằm trên cặp cánh gỗ đang đóng. Cần xác định cánh bên mở thông ra sân. |
| 7 → 4 | Tâm mũi tên nằm trên cụm chậu cây cạnh chân tượng. Cần kiểm tra lối vòng qua chậu. |
| 8 → 7 | Tâm mũi tên nằm phía trong bồn cây sau thành đá thấp. Lối lát gạch đi vòng ở cạnh bồn đang nhìn thấy. |
| 13 → 14 | Tâm mũi tên nằm trên gờ đồ thờ chạm đỏ vàng. Sàn đi cạnh đồ thờ nằm lệch khỏi tâm. |
| 14 → 15 và 16 → 14 | Tâm mũi tên ở sát mép cửa hoặc vùng vách bên đồ thờ. Chưa thấy rõ đường đi liên tục từ hai vị trí này. |
| 16 → 11 và 16 → 12 | Từ 16, mũi tên đến 11 hướng về gian có chiêng của 12, còn mũi tên đến 12 hướng về gian có trống hoa văn sao của 11. Có khả năng hai đích bị đảo. |

### Hai mũi tên qua sân đã đối chiếu

| Nguồn → đích | Điểm đặt quan sát trong Marzipano | Yaw | Pitch | Rotation |
|---|---|---:|---:|---:|
| 17 → 11 | Nền sân trống cạnh chậu cây, tiếp cận bậc thấp ở khoang cửa mở của dãy đối diện | 2.8939495414650587 | 0.2067444196415984 | 0 |
| 11 → 17 | Khoảng trống ngay qua ngưỡng cửa mở cạnh trống, nhìn về hiên có bảng công đức | 2.207195946899554 | 0.2899303382177685 | 0 |

Mặt `r` cấp 3 của 11 cho thấy qua khe cửa có cùng bảng công đức đầu vòm màu vàng, nền đen, bệ hồng và mái chạm đã thấy ở 0 và 17. Mặt `b` của 17 cho thấy đường đi qua sân từ hàng cột tới khoang cửa đang mở. Mặt `b` của 15 và 16 thấy cùng cụm cửa từ trong gian thờ. Tọa độ lấy bằng cách tạm dừng tự xoay, đặt điểm đi qua giữa khung nhìn Edge/Marzipano và đọc lại `yaw()` và `pitch()` của cảnh đang hoạt động. Biểu tượng mũi tên lên với `rotation: 0` hướng theo lối đi. Vị trí đặt tránh mặt cột, chậu và cánh cửa.

**Đã kiểm thử PASS.** Trong Edge, đã nhấp trực tiếp hai mũi tên theo lượt 17 → 11 → 17. Viewer chuyển đến đúng Scene ID và tiêu đề đích khớp tooltip ở cả hai lượt. Đã kiểm tra từ cả 18 nút của đồ thị sau thay đổi. Mỗi nút tới được 18 cảnh kể cả nó và toàn bộ 37 cạnh gốc khớp dữ liệu Git. Ảnh kiểm thử `17-vers-11.png` và `11-vers-17.png` nằm trong thư mục workspace `kiem-thu-360`.

### Các cặp còn cần xác nhận tại chỗ

- **0 ↔ 11.** Cùng khoảng sân với 17 ↔ 11 và có chung bảng làm mốc. Chưa bổ sung đường tắt vì 0 nằm lệch về đầu hiên, hướng tiếp cận cửa có nhiều chậu và cột che hơn. Giữ lộ trình 0 ↔ 17 ↔ 11.
- **17 ↔ 15.** Cùng phía tiếp cận như 17 ↔ 11. Cột và khung cửa thấy từ 15, nhưng đứng sâu hơn trong gian thờ. Chỉ đánh giá thêm khi cần đường đi vào thẳng trục gian thờ và có sơ đồ lối giữa các cột.
- **3 ↔ 15.** Chưa xác nhận cửa chung. Cảnh 3 có cửa ghép thanh thoáng phía trên, nền gạch bóng và cột chân đá chạm. Cảnh 15 có ván cửa sẫm kín phía trên, chân cột thấp và nền gạch mờ. Các ảnh hiện có chưa xác lập một ngưỡng dùng chung giữa cặp này.

Khi kiểm tra mũi tên mới tại chỗ, đối chiếu số cánh cửa và bảng công đức từ hai phía, kiểm tra độ thông thoáng của ngưỡng, rồi kiểm tra lượt đi và quay lại trong tour. Để chép tọa độ sau khi đã xoay ảnh tới tâm lối đi, dùng Console trên trang tour.

```js
window.stopAutorotate();
const activeScene = window.tourViewer.scene();
const scene = window.tourScenes.find((entry) => entry.scene === activeScene);
if (scene) {
  console.log({ id: scene.data.id, yaw: scene.view.yaw(), pitch: scene.view.pitch() });
}
```

## Đề xuất cảnh khởi đầu

Cảnh hiện tại là `0-01_bentrong`, ở cạnh bảng công đức và chỉ có một mũi tên trực tiếp. Cảnh `1-01_toancanh` cho thấy bố cục sân gạch, công trình mái ngói và lối tiếp cận. Hai mũi tên trực tiếp đến 10 và 17 đưa khách tới hai hướng tham quan. Khi chủ dự án duyệt thay đổi lõi, thay đúng dòng 390 của [index.js](../index.js#L390), từ `switchScene(scenes[0]);` thành

```js
switchScene(findSceneById('1-01_toancanh') || scenes[0]);
```

Hàm `findSceneById` đã có sẵn. Phần dự phòng giữ khả năng khởi tạo nếu ID đó bị thiếu trong một bộ dữ liệu khác. Lịch sử công trình, danh tính nhân vật được thờ, bản đọc chữ và thông tin hiện vật cần hồ sơ di tích hoặc xác nhận của người quản lý.
