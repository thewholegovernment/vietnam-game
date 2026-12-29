# HẺM 47 · Đồ họa và nước mưa

## Cách thử

Chọn Cài đặt → Đồ họa. Thấp, Trung bình, Cao, Siêu cao, Điện ảnh tương ứng với Mobile, Laptop, Balanced, High, Cinematic. Giữ các tên cũ trong tệp lưu và URL. Mức Điện ảnh dùng ngân sách tối đa 5,6 triệu điểm ảnh trước hệ số co và tối đa 20 bước dò phản chiếu. Màn hình nhỏ vẫn bị giới hạn theo mật độ điểm ảnh. Mức và kích thước bản đồ bóng thay đổi ở lần tải cảnh kế tiếp. Các công tắc xử lý ảnh áp dụng khi nhấn Áp dụng. URL có quality được ưu tiên. Thông số tự động dùng bộ điều khiển có sẵn với phản ứng nhanh khi chậm và hồi phục chậm. Mật độ mưa và mức dò phản chiếu cũng giảm khi độ phân giải giảm. Đề xuất mức dựa trên trung vị 60 khoảng thời gian dựng cảnh động hợp lệ, chịu ảnh hưởng của giới hạn FPS.

Mở với `?dev=1`, vào thế giới, nhấn F9. Các phím 1–4 bật tắt bóng tiếp xúc, phản chiếu, quầng sáng và sương mưa khi bảng mở. Thời gian CPU chỉ bao gồm khâu gửi lệnh vẽ. GPU hiện dấu gạch khi không đo được. Chọn giờ và thời tiết trong bảng phát triển. Chế độ này đặt độ ướt tức thì để chụp ảnh. Dùng `weather=shower`, `downpour`, `after` hoặc `clear`. Bỏ dev để thử quá trình tích nước và khô tự nhiên theo lịch chơi.

## Kiến trúc

Three.js r180 vốn đã dùng WebGL 2, vật liệu Standard, ánh sáng gián tiếp dạng lưới, dò phản chiếu từ bộ đệm chiều sâu, bóng tiếp xúc và ánh sáng bầu trời thay đổi theo giờ. Mưa trước đây đặt độ ướt theo từng trạng thái, thường mất ngay khi trời quang. Mặt đường giảm sáng khá đồng đều. Dải mưa cố định không thể suy ra bóng che của từng mái.

- `graphics.js` khởi tạo WebGL 2 với ưu tiên hiệu năng, kiểm tra giới hạn texture và renderbuffer, thăm dò adapter WebGPU bất đồng bộ, cảnh báo khi không khởi tạo được hoặc mất ngữ cảnh. Không thể xác nhận GPU rời chỉ từ lựa chọn ưu tiên. Phục hồi bằng tải lại ở mức Thấp có thể mất tiến độ sau lần lưu gần nhất.
- `hydrology.mjs` ghi cao độ lớn nhất của các tấm hộp ngang vào texture R8 1536 × 768, khoảng 1,125 MiB trên GPU. Dùng cùng ma trận đã biến đổi trước khi gom lô. Không thêm vật cản cho nước. Bản đồ lấy mẫu mỗi 25 cm, chỉ giữ mái cao nhất. Mái dốc, phần nhô nhỏ, mái di động, hình học riêng ngoài danh sách lô và đường biên có thể chưa chính xác. Bộ lọc tuyến đường vẫn giới hạn vùng mưa. Giọt rơi mép mái chỉ xấp xỉ một hướng.
- `rain.js` dùng hai đại lượng trong world.water. Màng nước tăng trước vũng nước, giảm theo nắng và mây. Dùng bước mô phỏng đang chạy, không mô phỏng thời gian đóng ứng dụng. Phun nước bằng điểm GPU ở hai bánh xe người chơi dựa trên lượng nước chung, chưa đo độ sâu ngay dưới từng bánh. Mưa dùng đoạn thẳng dịch chuyển trong vertex shader, số lượng cố định theo cấu hình.
- Màng nước điều chỉnh màu và độ nhám của bê tông, mặt đường, kim loại và xe máy dùng roadFinish. Lớp sơn được xấp xỉ qua độ nhám. Gạch men giữ tính phi kim. Bổ sung nẹp ban công ở trên cao. Không đổi thông số xe hay vị trí cửa.
- `light.js` giữ một lượt hậu xử lý, kết hợp AO chiều sâu, tán màu, lọc cạnh, SSR theo Fresnel, gợn nước, quầng sáng từ mip HDR, sương mưa, cân bằng màu và chuyển sang không gian đầu ra một lần. Ảnh phản chiếu khuất màn hình dùng màu trời. Đây không phải ray tracing. Thiết bị thiếu HDR dùng đích 8 bit.
- Nhiều vật liệu dựa vào onBeforeCompile và ShaderMaterial, gồm cả pipeline gộp xe, địa hình và chiều sâu. WebGPURenderer cần chuyển shader sang TSL và thay riêng lượt hậu xử lý. Vì chưa có bản tương đương đã kiểm thử, không cung cấp lựa chọn backend WebGPU hoặc số đo tốc độ của nó.
- Tất cả phần bổ sung do dự án tự tạo bằng mã. Không tải tài sản bên ngoài hoặc thêm phụ thuộc.

## Kiểm thử lặp lại

Chạy `npm ci`, sau đó `VITE_H47_DIRECT=true npm run dev -- --port 5183` trong Bash. Dùng hồ sơ thử nghiệm riêng. Mở terminal thứ hai.

```sh
node check-hydrology.mjs
node check-gpu.mjs
node check-tropical.mjs 5183 final Mobile
npm run build -- --outDir .local-preview
```

check-gpu dùng cảnh nhỏ kiểm tra cả năm cấu hình, chuyển mưa sang khô, phun nước, lỗi WebGL và trường hợp thiếu ngữ cảnh. check-tropical dùng cảnh game, bốn góc cố định, Chromium và SwiftShader 512 × 320. Mỗi thời gian là một lần render kèm đọc ảnh và mã hóa JPEG đồng bộ. Kết quả chịu ảnh hưởng tải CPU, khởi tạo shader và luồng tải xe. Không dùng các số này làm FPS hoặc kết luận tăng tốc. Ảnh có thể khác vị trí xe và giọt mưa.

### Kết quả tại máy thử

Chromium 156.0.8078.79 trên Linux, ANGLE Vulkan SwiftShader Subzero, giới hạn texture và renderbuffer nhỏ hơn là 8192. Mỗi cảnh đo một lần ở từng bản khi không chạy kiểm tra khác.

| Cảnh | Trước (ms) | Sau (ms) | Lệnh vẽ trước và sau | Tam giác trước → sau | Texture trước → sau |
|---|---:|---:|---:|---:|---:|
| Hẻm lúc 19 giờ mưa lớn | 9739 | 9140 | 115 | 278451 → 279051 | 53 → 54 |
| Đường lớn trưa sau mưa | 3238 | 2990 | 152 | 202006 → 202030 | 70 → 71 |
| Quán cà phê 7 giờ | 10079 | 8894 | 126 | 135674 → 135674 | 72 → 73 |
| Hẻm 17 giờ 30 | 9900 | 9886 | 109 | 335635 → 336235 | 72 → 73 |

Khi chạy cùng kiểm tra di động, bốn thời gian sau lần lượt là 15989, 5061, 12835 và 14633 ms. Chưa đo tốc độ trên GPU vật lý hoặc thời gian GPU riêng biệt. Chưa có benchmark hành trình xe, nội thất hay giao thông đông ở từng mức. Chưa chuyển toàn bộ xe lớn, đồ gia dụng hoặc mô hình nhân vật. Chưa có cài đặt riêng cho mọi hiệu ứng, phản chiếu ngoài màn hình, mô phỏng nước theo từng ô địa hình hay thay đổi LOD bóng theo thời gian.
