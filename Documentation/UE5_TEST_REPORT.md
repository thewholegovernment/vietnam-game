# Kết quả Cloud

Linux x64, GCC 14.2, Node 24.22.3, Python 3.12, Blender 4.3.2. Giới hạn RAM quan sát 32 GiB, khoảng 58 GB đĩa trống khi kiểm. Không thấy /dev/dri, Unreal Editor, UBT, UAT, Visual Studio, Windows SDK hay PowerShell. Chưa xác nhận bất kỳ plugin UE nào bằng cách tải trong Editor.

|Thao tác|Kết quả thực tế|
|---|---|
|python Migration/inventory.py|468 tệp web và kho gốc được lập chỉ mục|
|node Migration/data.mjs export|17 hồ sơ, 114 khóa thoại/UI song ngữ, bảng xe và đơn mẫu|
|node Migration/extract.mjs với Vite, Chromium|23 tệp, tổng 143.546 tam giác trên mọi biến thể, không phải số vẽ một khung. Dừng có chủ đích tại Captured, Vite cảnh báo nhiều bản Three trong trang trích|
|node Migration/check.mjs|Đạt. So danh mục, đơn mẫu, tọa độ, dữ liệu hữu hạn và kích thước, vùng sơn thân, 5 tia qua mỗi cửa ở một độ cao, so cánh đóng và mở ở giữa|
|CLI convert với makeWorld|Tạo được JSON mới, lần ghi trùng bị từ chối EEXIST. Kiểm thêm phiên bản sai, tiền NaN và mã xe lạ|
|Migration/check.cpp theo lệnh dưới|Đạt. Giá của bảy xe, thiếu tiền, trùng mua, biển, quyền, mẫu xe, hai trạng thái đơn độc lập, đúng hạn, trễ, chống trả hai lần, xăng, tip, mưa, khô|
|python -m py_compile Migration/*.py|Đạt kiểm cú pháp. Chưa gọi API unreal|
|Blender inspect_mesh.py|Xuất .blend, .glb và PNG Cycles. Xe dài 1,890 m từ -1,0061 đến +0,8839 m, hai phần 3.880 và 2.084 tam giác. Ảnh xem trước có độ chi tiết thấp, không phải ảnh UE|
|18 kiểm tra Node cũ|Tất cả trả mã 0. Chỉ phản ánh bản web|
|Hem47.Rules.Shift, Hem47.Save.IndependentWorlds|Đã viết, chưa biên dịch hoặc chạy|
|Build Win64, Editor, PIE, UAT, hiệu năng|Chưa chạy. Không có FPS, ảnh Unreal hoặc exe|

Chạy ở thư mục gốc với GCC có C++20 và assert bật.

```sh
g++ -std=c++20 -O2 -Wall -Wextra -Werror -I Unreal/Hem47/Source/Hem47 Migration/check.cpp -o /tmp/h47_check
/tmp/h47_check
for t in network speed break courier-trust tenant alterations households city collision anatomy tickets dispatch simulation drive handling bikes routines ties
do
  node check-$t.mjs || exit 1
done
```

Các bước kiểm tra chuyển động, giao diện, va chạm và render còn lại ở [danh sách Editor](UE5_PENDING_EDITOR_TASKS.md).
