# HẺM 47 · Bàn giao Cloud → Local

Nhánh feature/unreal-engine-5-migration dựa trên 43b406e. Không đẩy GitHub, không thay đổi web hoặc GitHub Pages. Chưa có mốc nào được nghiệm thu toàn bộ.

## Đã thực hiện

- Mốc 0. Kiểm môi trường, lập [ma trận](UE5_MIGRATION_MATRIX.md), chỉ mục, đối chiếu quy tắc và [quyền tài sản](UE5_ASSET_MANIFEST.md). Chưa đọc thủ công toàn bộ mã hoặc tái hiện mọi lỗi.
- Mốc 1. Tạo Hem47.uproject mục tiêu UE 5.5, các target, cấu hình, controller mặc định, nhân vật Enhanced Input, GameMode, script Editor và build. [Quyết định kiến trúc](UE5_ARCHITECTURE.md). Chờ biên dịch trên Windows.
- Mốc 2. Đã chạy chuyển đổi hình học phòng 201, thang, cửa, hẻm, quán, Thảo và xe. Đã kiểm thử độc lập luật của một đơn, giá xe, quyền, thời tiết và dữ liệu. Mã runtime di chuyển, lái, lưu và ánh sáng đang chờ kiểm trong Unreal.
- Chuẩn bị cho các mốc sau. Tệp Migration/legacy.json giữ dữ liệu, scene.json ghi vị trí trích thực và số tam giác. Công cụ chuyển save sang JSON giữ bản gốc. Chưa triển khai chiến dịch đầy đủ. [Kết quả](UE5_TEST_REPORT.md).

## Việc đầu tiên trên máy cá nhân

1. Đọc [cài đặt](UE5_LOCAL_SETUP.md), [hướng dẫn build](UE5_BUILD_GUIDE.md) rồi chạy Build, Setup, Test, Play theo thứ tự. Thu log UHT và sửa lỗi đầu tiên trước khi chạy tiếp.
2. Theo [checklist](UE5_PENDING_EDITOR_TASKS.md), xác nhận phòng và bậc thang, vị trí Dream, giao Thảo và tính độc lập giữa hai thế giới. Cập nhật báo cáo bằng log thật.
3. Bổ sung rig, tài sản đã duyệt và Niagara. Các phần chưa làm gồm chiến dịch, hai kết, AI, động vật, giao thông, UI, âm thanh, mở rộng bản đồ, quản lý save và đóng gói. Xem [giới hạn](UE5_KNOWN_ISSUES.md) và [lộ trình](UE5_ROADMAP.md). Cập nhật tệp này sau từng mốc.
