# Va chạm trong Hẻm 47

## Đơn vị và nguyên nhân

Một đơn vị Three.js là một mét. Các thông số trong fleet.js dùng milimét, xe có tỷ lệ 0,001. Trục đứng là Y. Góc quay quanh Y dương đưa +Z về +X. Tọa độ xe nằm giữa hai trục bánh.

Trước đây người đi bộ chủ yếu bị giới hạn bởi dải tọa độ (nửa bề rộng 0,946 và 0,79 m). Các truy vấn dùng 0,14 m với xe đỗ, 0,18 m với người và xe qua lại, 0,16 m lúc xuống xe và 0,24 m khi xe lớn áp sát. Xe máy dùng năm đĩa với bán kính tới 0,36 m, còn kiểm tra xe động chỉ lấy ba điểm. Hộp theo trục thế giới của vật xoay bao cả phần rỗng. Bộ lọc theo tọa độ tâm bỏ qua nhiều vật ở xa hẻm chính. Không tìm thấy bằng chứng mọi cột đều được cộng hai lần bán kính.

## Cách tích hợp

- collision.mjs lưu nửa kích thước vật, đáy, đỉnh và hướng. Lưới ô 2 m đưa vật vào các ô cách biên tối đa 0,55 m để truy vấn một ô. Với bán kính lớn hơn thì duyệt toàn danh sách. Khoảng dự phòng này không tham gia phép đo khoảng cách.
- Trụ người chơi cao 1,70 m, bán kính 0,20 m cộng 0,005 m một lần. Mắt cao khoảng 1,50 m và góc nhìn độc lập. Mỗi bước dài tối đa 0,04 m. Bỏ qua phần trên đầu và vật thấp đến 0,19 m. Chiếu chuyển động ra khỏi mặt tiếp xúc, giữ thành phần tiếp tuyến. Vị trí cũ nằm trong vật được phép đi ra nếu độ lấn không tăng.
- solid-geometry.mjs nhận hình và ma trận thế giới cuối của từng phần trước khi gộp. Hộp xoay và trụ đứng dùng phép thử trong hệ tọa độ vật. Với nhóm mới, cập nhật ma trận cha và truyền matrixWorld. Với từng instance, nhân matrixWorld với ma trận instance trước khi đăng ký. Không đăng ký lại mesh đã gộp.
- main.js đăng ký vật tĩnh theo lô. rental.js tách phòng, nội thất, tường, lan can và cánh cửa 201. Bậc thang dùng cao độ liên tục của building.mjs. Sàn thấp, gạch và vỉa hè được xử lý riêng. Đèn giao thông đăng ký trụ lúc tạo. Giữ giới hạn bản đồ, chiều sâu cửa hàng, vùng cầu thang và luật đèn đỏ.
- Lớp động gồm cửa trượt và vật tạm. Phương tiện, người qua đường, vùng tương tác và camera có truy vấn riêng. Không dùng bán kính hội thoại để chặn đường. Camera ngồi vẫn chọn góc bằng raycast trong seated-camera.js. Khi nghiêng xe, kiểm tra khoảng trống quanh mắt.
- Không thay đổi cấu trúc bản lưu. Không lưu lưới, tiếp xúc hoặc hình gỡ lỗi.

## Xe máy và xe lớn

Mười đĩa trong bike-body.mjs mô phỏng thân, bánh, phuộc và hai tay nắm. Các phần trước quay quanh trục bánh trước. Bỏ qua gương và phụ kiện. Đầu sau và trước đo bằng Box3.setFromObject với precise bật, tay lái thẳng, làm tròn tới mm.

| Xe | Sau (m) | Trước (m) |
| --- | ---: | ---: |
| Dream | -1,006 | 0,885 |
| Wave | -1,022 | 0,892 |
| Vision | -1,011 | 0,915 |
| AirBlade | -0,994 | 0,894 |
| SHMode | -1,023 | 0,929 |
| Exciter | -1,042 | 0,934 |

Drive vẫn tích phân 120 Hz. Khi lên xe, bỏ qua chính xe đang điều khiển. Khi xuống xe, thử hai phía và các góc khác, kiểm tra đường đi theo bước 4 cm cùng chỗ đứng sau khi dựng xe. Nếu hết chỗ thì giữ nguyên tư thế lái và báo cần dời xe. Xe lớn lấy chiều dài, chiều rộng và hướng từ chassis. Khoảng cách đến góc đo theo điểm gần nhất. Giữ mức mất 75 HP và năng lượng với xe lớn, 50 với xe máy và thời gian chờ 3 giây.

## Gỡ lỗi

Mở /?dev=1 rồi nhấn F8. F7 chuyển chế độ nhìn xuyên khi đang bật. Hướng tâm màn hình vào biên va chạm để đọc thông tin. Xanh lá là vật tĩnh, cam là vật động, xanh lam là người chơi, tím là phương tiện, vàng là vùng tương tác, đỏ là điểm chạm và pháp tuyến đi bộ. F8 lần nữa thu hồi tài nguyên. Cảnh báo khi một chiều vượt kích thước mẫu hơn 12% cộng 2 cm. Không so sánh các phần mô phỏng bằng đĩa và hộp chiếu nghiêng với kích thước nguyên mẫu.

## Kiểm tra

Chạy `node check-collision.mjs` cho cột, khe hẹp, tường xoay, vị trí chồng lấn, cửa động, cao độ, sáu xe và 10/30/60/144 FPS. Với Vite ở cổng 5173, chạy `node check-collision-play.mjs` cho đường, ngưỡng cửa, cầu thang, phòng 201, Dream và F8/F7. Chạy thêm check-first-run.mjs với --shots và --touch, check-bike-keys.mjs, check-embodiment.mjs và check-city-play.mjs để thử chuyển trạng thái thực.
