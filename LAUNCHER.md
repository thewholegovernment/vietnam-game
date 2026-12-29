# HẺM 47 · Trình khởi động

## Chạy và đóng gói

Dùng Node 22.12 trở lên. Tại thư mục gốc, chạy lần lượt

```sh
npm ci
npm run dev
```

Mở http://localhost:5173/. Chạy `npm run build -- --outDir .local-preview` để kiểm tra bản tĩnh, sau đó `python3 -m http.server 5191 --directory .local-preview`. Lệnh `npm run build` của dự án ghi vào docs cho GitHub Pages. Không commit thư mục sinh ra. Các đường dẫn tương đối hỗ trợ thư mục con /vietnam-game/.

Trong bản production trên HTTPS hoặc localhost, chờ service worker cài xong trước khi ngắt mạng. Dùng chức năng cài ứng dụng của trình duyệt nếu được hỗ trợ. Đóng mọi thẻ game và mở lại để kích hoạt bản cập nhật đã tải. Xóa dữ liệu trang có thể xóa cả thế giới đã lưu.

Để chạy Electron, sau khi cài gói ở thư mục gốc, chạy trên Windows

```sh
npm ci --prefix desktop
npm run desktop:dev
npm run desktop:win
```

Lệnh cuối tạo bản x64 NSIS và portable trong desktop/dist. Chỉ cần portable thì chạy `npm run desktop:site` rồi `npm --prefix desktop run portable`. Bản không có chữ ký có thể bị SmartScreen cảnh báo. Trình đóng gói NSIS trên Linux cần Wine. Không phân phối tệp Setup từ lần build lỗi.

Electron tải cùng bản web qua hem47://game/. Cửa sổ dùng sandbox, context isolation và không cấp Node cho trang. Preload chỉ cho đổi, xác nhận hoặc hoàn tác chế độ cửa sổ và thoát. Chế độ không viền giữ WebContents khi đổi cửa sổ. Dùng `--safe-display` để mở lại ở chế độ cửa sổ. F11 đổi toàn màn hình, có 15 giây xác nhận. Web cần thao tác trực tiếp và có thể thoát toàn màn hình khi tải thế giới. Nhấp lại vào khung hình để yêu cầu khóa chuột và phục hồi lựa chọn toàn màn hình.

## Chơi và lưu

Chọn **Bắt đầu trò chơi**, nhập tên rồi xác nhận. Mỗi thế giới khởi đầu với Khải ở phòng 201 và Dream biển 59-G3 96669. Dùng **Tải trò chơi** để chọn, đổi tên, xuất hoặc xóa một thế giới. Xuất JSON trước khi chuyển máy, đổi trình duyệt hoặc xóa dữ liệu. **Nhập bản lưu** tạo ID mới và chỉ lấy trạng thái chơi hiện tại, tên cùng thời lượng. Chỉ nhập tệp tin cậy. Kích thước nhập tối đa 4 MB. Hai bản có thể trùng tên.

Web và PWA lưu trong IndexedDB của hồ sơ trình duyệt theo origin, cơ sở hem47, kho worlds. Electron dùng dữ liệu Chromium trong app.getPath('userData'), thường là `%APPDATA%\Hẻm 47` trên Windows. Đóng game trước khi sao chép cả thư mục. Không đồng bộ đám mây. Tránh mở cùng thế giới ở nhiều cửa sổ. Bản ghi hoàn tất sau cùng sẽ thắng.

worlds.mjs kiểm tra phiên bản 1 và các trường thiết yếu. Lần chạy đầu sao chép hem47.courier.1 sang hem47.legacy.backup, giữ khóa cũ, nhập bản thủ công tương thích làm dự phòng và đánh dấu hem47.migrated. hem47.pending.<id> trong localStorage giữ lần ghi đang chờ IndexedDB để thao tác mua xe có thể xác nhận đồng bộ. Sau khi khởi động lại, dữ liệu chờ hợp lệ được ghi tiếp. Nếu dung lượng bị giới hạn, xuất thế giới trước khi dọn dữ liệu.

Esc mở **Tạm dừng**. Vòng lặp dừng trước mô phỏng và đặt lại mốc thời gian khi tiếp tục. Trong điện thoại hoặc hoạt động có điều khiển riêng, Esc ưu tiên đóng hoặc rời hoạt động. **Lưu trò chơi** chụp ảnh JPEG 224 × 126 khi có thể. Tự lưu theo các mốc gameplay và khi ẩn trang, có thể tắt. Mua xe vẫn cần ghi dữ liệu. Khôi phục dùng bản thủ công gần nhất hoặc trạng thái trước lần ghi. **Thoát không lưu** bỏ tiến độ sau lần ghi gần nhất, không đảo giao dịch đã lưu.

## Điều khiển và hình ảnh

WASD di chuyển, Shift chạy, Space nhảy, C cúi, E tương tác, P mở điện thoại. Trên xe, Space phanh và C điều khiển côn. Phím Ctrl trái trước đây cho phép kết hợp với W khi đi bộ. Trình duyệt có thể xử lý Ctrl+W hoặc Ctrl+E trước trang. Chưa tái hiện lỗi chỉ nhấn E mở thanh địa chỉ. Bộ lọc bàn phím chặn sự kiện menu tới game, nhường ô nhập văn bản và xóa trạng thái giữ phím khi mất tiêu điểm. Có thể gán lại Ctrl trái trong Cài đặt, nhưng C an toàn hơn trên web.

Bốn thẻ cài đặt dùng chung hem47.settings. Âm lượng tổng, nhạc menu, xe, môi trường và hiệu ứng dùng Web Audio. Hiệu ứng gồm tiếng bấm nút. Chọn **Áp dụng** để lưu. Nhạc chỉ bắt đầu sau thao tác người dùng. Giao diện mới hỗ trợ Việt và Anh. Một số nội dung cũ vẫn chỉ có tiếng Việt. Trong game, Cài đặt → Bản đồ và thiết lập nâng cao mở bản đồ, điều chỉnh tay cầm và tùy chọn gameplay cũ.

WebGL dùng lựa chọn GPU hiệu năng cao của Three.js và các mức Mobile, Laptop, Balanced, High sẵn có. Preset có hiệu lực khi tải lại và tham số quality trong URL được ưu tiên. Có thể chỉnh tỉ lệ dựng hình, FOV đi bộ, giới hạn 30 FPS và chuyển động menu. Cảnh menu dùng bản sao tạm của khu phố, giới hạn khoảng 15 lần vẽ mỗi giây và ngừng vẽ khi ẩn. Đây là giới hạn thiết kế, không phải kết quả đo FPS. procession.js tạo người giao hàng và xe riêng, kiểm tra đường trống phía trước, quay bánh và lặp lại sau 20–60 giây. Không ghi hồ sơ Khải khi ở menu.

## Kiểm tra

Trên Vite mặc định với Chromium ở /usr/bin/chromium, chạy từng lệnh

```sh
node check-worlds.mjs
node check-shell.mjs
node check-launcher.mjs
npm run check:mobile
npm run check:views
```

Để thử ngoại tuyến, phục vụ bản production cục bộ rồi chạy `BASE_URL=http://localhost:5191/ PWA=1 node check-launcher.mjs` trong Bash. Các kịch bản cũ yêu cầu vào thẳng game có thể dùng máy chủ riêng `VITE_H47_DIRECT=true npm run dev` với hồ sơ trình duyệt thử nghiệm. Chế độ này chỉ dành cho Vite dev và dùng kho lưu cũ.

Cần kiểm thử thêm trên Windows thật với nhiều màn hình, tay cầm, thay đổi DPI, mất tiêu điểm khi lái và tiến trình truyện dài. Trình duyệt có thể từ chối đóng thẻ hoặc khóa chuột. Chuyển thế giới tạo lại trang để tách bộ nhớ và các bộ định thời, vì vậy sẽ phải tải lại cảnh. Chưa có khóa ghi giữa nhiều thẻ và chưa kiểm tra toàn bộ cấu trúc lồng nhau trong tệp nhập.
