# Hẻm 47 – cửa phòng, giao thông và sinh hoạt

## Phòng 201

Tia nhìn từ (8,55 m, 4,77 m, 7,37 m) theo chiều +X ban đầu đụng mặt hộp ở X = 9,80 m. Đây là tầng trên của căn nhà quay ra hẻm ngang, tâm (11,70 m, 4,907 m, 6,088 m), kích thước 3,80 × 3,289 × 7,91 m. Khi chuyển sang trong phòng đóng cửa, game ẩn các lô bên ngoài, nên lỗi dễ bị nhầm với việc bật tắt cánh cửa. Giới hạn chiều sâu theo ranh phòng và độ lùi mặt tiền trước khi tạo hình, đăng ký va chạm và tính ánh sáng. Giữ cánh cửa trượt cùng cơ chế che khuất. Bài kiểm thử trình duyệt kiểm tra tam giác hiển thị từ cả hai phía ở ba vị trí, ngoài kiểm tra vùng đi bộ.

## Đường Nguyễn Kiệm

Vòng xe lớn cũ quay đầu theo nửa đường tròn ở X = 70 và 261 m. Mỗi chiều nay là một làn riêng dài 401 m, nối qua hai hầm ở ngoài giới hạn chơi. Mỗi làn có tám xe. Xe giữ nguyên chiều, nối lại sau vách cuối hầm. Độ lệch tâm tăng liên tục từ 2,73 lên 3,75 m khi đường mở rộng. Hướng thân và hộp va chạm lấy từ tiếp tuyến. Mỗi xe kiểm tra xe trước, hàng xe ở lối ra giao lộ, đèn, người chơi, xe đỗ và xe máy xung quanh. Khi hết chướng ngại, xe tăng tốc dần. Chưa có thuật toán chuyển làn vượt xe đỗ lâu dài, một làn bị chắn kín vẫn phải chờ. Không mở rộng mạng đường dành cho người chơi.

## Gỡ xe

Mô phỏng 120 Hz trước đây yêu cầu mọi tiết diện phải trống ngay sau bước lùi đầu tiên. Với đầu Dream lấn 55 mm vào cột, lùi một giây vẫn đứng tại Z = 10,09 m. Hiện mỗi bước giới hạn tổng quãng dịch chuyển và cung quay 4 cm. So độ lấn từng tiết diện với cùng vật cản, giữ tiếp tuyến và chỉ chấp nhận bước thoát không làm nặng thêm tiếp xúc. Phép thử với ô tô dùng khoảng cách có dấu đến khung xe, xe máy dùng từng cặp hình tròn.

Nếu đã lấn vật thể và giữ lùi quá 0,55 giây vẫn kẹt, thử tối đa 16 hướng với các mẫu cách nhau 2 cm trong bán kính 30 cm. Chỉ đẩy dần theo đường có đích trống, kiểm tra lại ở mỗi bước. Thả lùi để hủy. Không đổi xe, biển số, tiền hay nhiệm vụ. Nếu không có đường an toàn thì dừng. Đây là lấy mẫu bảo thủ, chưa phải lời giải liên tục cho mọi cấu hình chồng lấn.

## Nhân vật và nội thất

Dùng lại bộ xương và bộ giải IK hai đoạn. grips.mjs đồng bộ điểm cầm sau khi trộn tư thế và sau khi giới hạn tầm với. Vật hai tay nhận trung bình hai hiệu chỉnh. Đũa có hai thanh, một thanh xoay khi gắp, thức ăn đi theo đầu đũa tới miệng. Nhân viên eastCafe đưa khay khi làm việc. Đây là động tác tại chỗ, chưa có quy trình phục vụ từng bàn hoặc mô phỏng lực ngón tay. Tư thế nằm dùng hai phần cơ thể ghép sẵn, chưa phải bộ xương toàn thân cho giấc ngủ. Giường dùng chung mốc nệm và võng xoay quanh trục treo. Giữ thời lượng nghỉ, góc nhìn chuyển cảnh và quy tắc tính năng lượng.

Các chi tiết mới gồm đầu giường, viền nệm, chăn gấp, tủ lạnh, nồi cơm, tranh, chiếu, phin cà phê, nước đá, viền bát đĩa, món ăn và lồng quạt. Mô hình tạo bằng mã trong dự án, không nhập tài sản bên ngoài hoặc thêm phụ thuộc. Chưa thay toàn bộ nội thất, hệ thống chiếu sáng hoặc vật liệu trong thành phố.

## Thử lại

- Chạy node check-drive.mjs, node check-city.mjs, node check-anatomy.mjs và node check-rest-poses.mjs.
- Chạy npm run dev rồi node check-collision-play.mjs. Thử đứng ở chiếu nghỉ, mở cửa rồi nhìn lại khi bước ra.
- Trong ?dev=1, F6 xem bộ xương, trục tay và vị trí vật cầm. F8 xem va chạm, hướng xe, thời gian chờ khi ngắm xe, điểm tựa và trạng thái cửa. F7 bật nhìn xuyên khi F8 đang mở.
- Kiểm thử tổng hợp 180 giây dùng hàng xe lớn trên đường trống có đèn, sau đó thêm kịch bản xe máy đứng chắn rồi rời đi. Không suy ra FPS trên điện thoại hoặc bảo đảm mọi tình huống giao thông từ bài này.
