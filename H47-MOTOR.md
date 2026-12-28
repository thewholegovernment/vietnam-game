# H47 MOTOR · Hướng dẫn kỹ thuật

## Danh mục và ưu tiên

| Tài sản | Tình trạng và nguồn | Chuyển động | Va chạm và chi phí |
|---|---|---|---|
| Khải, ưu tiên cao | Cơ thể góc nhìn thứ nhất trong motion.js, bàn tay trong cockpit.js. Chỉnh dáng tay áo, cổ tay và vị trí chân. | Khuỷu tay giải theo cổ tay, cử động lên xe và vươn tới khóa như trước. | Dùng thân người đi bộ và bộ va chạm xe hiện có. Không dựng đầu trước mắt. |
| Cư dân, nhân viên, ưu tiên cao | cast.js dùng sáu thân người skinned có sẵn ở lab. Bổ sung biến thể gò má, thân, nếp vải, đường may và đồng phục. | lab/motion.js giữ nhịp đi, đổi tư thế, biểu cảm và IK. Anh Minh chuyển từ làm việc sang trò chuyện khi người chơi tới quầy. | Ba cấp chi tiết, dùng chung lưới. Cấp cao trả về kho khi khuất. Giữ chế độ nhân vật cũ. |
| Mực, Vàng, Mít, Mướp | companion.js dựng lưới mới bằng các tiết diện, màu lông theo đỉnh. | 16 xương mỗi con. Bước theo quãng đường, co chân khi nằm, ngủ, chớp mắt, ngoáy đuôi và cúi đầu. | Giữ hành vi né người, không biến đuôi thành vật cản. Giảm nhịp cập nhật sau 6 m, ẩn ngoài 15 m. |
| Xe máy, ưu tiên cao | fleet.js dựng thân theo từng dòng xe. Biển vẽ theo mã chủ xe. | Xe đang lái có trục cổ, bánh, phuộc, tay và đèn. | 10 hình tròn mỗi xe. Bản gần 33.142–38.368 tam giác, bản nhẹ 5.904–7.592 theo check-bikes.mjs. |
| Nội thất, ưu tiên vừa | rental.js, kitchen.js và main.js tạo ghế có nan, mặt đôn bo cạnh, ngăn kéo, đường viền nệm, tay nắm, quạt và chai nước. | Tĩnh, giữ điểm tương tác. | Gộp hoặc tạo nhiều bản dùng chung lưới. Đăng ký mặt ghế trước khi gộp. |

## Vòng đời

- assets.js nhận bộ URL glTF/GLB theo cấp chi tiết hoặc hàm dựng. Các lượt lấy chung khóa chờ cùng một Promise. Mỗi bản sao có xương và AnimationMixer riêng. Gọi release khi dùng xong. Bộ nhớ đệm thu hồi tài nguyên ở lượt trả cuối. Mô hình dự phòng do bên gọi cung cấp. Cửa hàng dùng nhánh dựng tại chỗ. Nhân vật tiếp tục dùng tệp nhị phân sẵn có.
- catalog.mjs giữ giá nguyên đồng, màu, thông số vật lý và cấu hình hiển thị. Thứ tự xe giao thông trong bike-body.mjs độc lập với danh mục bán. Bán kính tra cứu nhanh bao được đuôi SH 350i. Xem [bảng giá](README.md#h47-motor) và [nguồn](ASSET_LICENSES.md).
- Cửa hàng ở 47/21, giữa mặt tiền tại (0, −48,6). Hai dãy xe trưng bày đứng ngoài danh sách xe có thể lái. Mô hình chi tiết được tạo dần khi đi tới. Màn hình chọn màu dùng cảnh và camera riêng, vẽ khi thay đổi và giải phóng khi đóng.
- ownership.mjs kiểm tra số dư, mẫu, màu, xe trùng và trạng thái lái. motor-shop.js thử các chỗ giao trước cửa, kiểm tra thân xe và lối đứng. Nếu chưa có chỗ trống thì không trừ tiền. Bản ghi thay xe, tiền, nhiên liệu và vị trí đi cùng một lần ghi localStorage. Lỗi ghi hủy mô hình đã chuẩn bị. Xe mới thay xe riêng số 2, không đổi tham chiếu trong danh sách, không trả tiền xe cũ. Sau khi thay, phản hồi cũ từ worker không được ghi đè lưới mới.
- save.mjs đọc bản cũ thiếu hồ sơ bằng Dream đỏ đô. Khóa xe mượn tách khỏi biển riêng 59-G3 96669. Dấu chấm trên biển chỉ dùng khi vẽ. Quy tắc này chỉ áp dụng trong game.

## Đèn và kiểm tra

Vỏ đèn theo mô hình nhưng quầng sáng cũ ở evening.js dựng lại vị trí từ tọa độ xe, chiều cao cố định và một phần góc lái. Khi xoay ghi đông, chúng tách nhau. Đèn hiện lấy ma trận thế giới của điểm gắn trên cổ lái hoặc thân. Hướng chiếu trên mặt đường lấy trục +Z của cùng điểm. Với Air Blade và hai SH lớn, lấy trung điểm cặp đèn. Đèn hậu đi theo tiết diện cuối của vỏ. Chùm sáng dùng shader mặt đường hiện có.

Bật `?dev=1`, nhấn F6 để xem xe đang lái hoặc nhân vật, xe gần hướng nhìn. Khi lái, các trục hiển thị vị trí bánh, tay và đèn. F8 bật va chạm, F7 đổi chế độ xuyên vật thể. Đóng lớp tương ứng để thu hồi tài nguyên.

Chạy `node check-motor.mjs`, `node check-bikes.mjs` và `node check-collision.mjs`. Với Vite ở cổng 5173, chạy `node check-articulation.mjs`, `node check-motor-play.mjs` và thêm `--touch` để kiểm tra bố cục di động. Bài kiểm tra mua xe đặt vị trí và tăng tiền trong hồ sơ thử, sau đó dùng giao diện, khởi động xe và tải lại. Bài kiểm tra trục đặt góc trực tiếp ở hai vận tốc.

## Giới hạn

Đây là mô hình thủ tục. Chưa kiểm chứng từng đời xe bằng ảnh đa góc, chưa thay toàn bộ nhân vật và vật dụng, chưa có mô phỏng lông hay đầy đủ clip động vật. Hoạt họa thú dựa trên lịch có sẵn. Xe giao thông dùng xấp xỉ ánh sáng riêng. Chưa đo FPS hoặc bộ nhớ GPU trên điện thoại thật. Cần đo thời gian dựng mẫu lần đầu ở máy yếu và thử toàn bộ hành trình chơi dài ngày. Hệ thống lưu giữ giả định một phiên chơi hoạt động tại một thời điểm.

## Số đo trong môi trường phát triển

Chromium dùng SwiftShader, chọn preset Mobile. Khi thử ở màn hình 390 × 740, ngay trước cửa có 46 lệnh vẽ với 64.458 tam giác. Từ giữa lối vào có 34 lệnh vẽ với 50.414 tam giác. Đây là hai khung hình khi đang nạp dần mô hình. Không suy ra tốc độ khung hình từ hai số đo này.

Bài kiểm tra bản đồ đi qua 3.234 điểm và 14 lối vào, với 12.337 vật cản tĩnh. Trung vị tám lượt, mỗi lượt 20.000 truy vấn, là 64,75 ms. Máy cũng chạy thử nghiệm trình duyệt khác nên đây chỉ là số tham khảo. Bài thử cửa hàng kiểm tra thêm đường giữa hai dãy từ z = −41 đến khoảng −57,9 m và 90 thành phần va chạm của chín xe.

Trên Dream, chênh lệch vị trí tâm đèn giữa hai góc lái ±0,41 rad là 6,78 cm. Khi chạy mô phỏng 9 m/s, góc lái ±0,09 rad cho chênh lệch 1,53 cm. Đèn cố định trên thân của Air Blade và hai SH lớn không đổi vị trí khi chỉ thay đổi góc lái. Đo bằng ma trận của mô hình đang lái, với nghiêng thân giữ nguyên giữa hai lần đo.

## Phạm vi kiểm thử đã chạy

- Node đã qua `check-motor.mjs` cùng các tệp `check-*.mjs` cho network, speed, break, courier-trust, tenant, alterations, households, city, collision, anatomy, tickets, dispatch, simulation, drive, handling, bikes, routines và ties.
- Chromium đã qua `npm run check:views`, `npm run check:mobile`, `node check-wear.mjs`, `node check-bike-keys.mjs`, `node check-collision-play.mjs`, `node check-embodiment.mjs` và `node check-first-run.mjs --touch`. Các lượt kiểm tra chạy ở những bước khác nhau trong quá trình thay đổi.
- `node check-articulation.mjs` kiểm tra ma trận nguồn sáng, tay lái và bánh xe trên chín mẫu. `node check-motor-play.mjs` kiểm tra mua và tải lại trên máy tính. Lượt `--touch` còn kiểm tra chạm vào xe trưng bày, đóng cửa sổ, gặp người bán, từ chối khi thiếu tiền và chờ xác nhận trước khi trừ tiền.
- Bản dựng dùng `npm run build -- --outDir .local-preview`. Dự án chưa có lệnh lint trong package.json. Không kiểm chứng được độ chính xác theo ảnh hãng hoặc hiệu năng phần cứng thật bằng các bài kiểm tra này.
