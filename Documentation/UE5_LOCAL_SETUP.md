# Bắt đầu trên Windows

1. Giải nén bộ nguồn đầy đủ vào đường dẫn ngắn, chẳng hạn D:\Hem47. Nếu đang có clone sạch ở 43b406e, có thể dùng git am với patch trên nhánh riêng thay cho giải nén. Không áp dụng đồng thời hai cách. Kiểm tra có Unreal\Hem47\Hem47.uproject và 23 tệp Content\Migration\*.h47.
2. Cài Epic Games Launcher và Unreal Engine 5.5.x bản chính thức, chọn hỗ trợ Windows. Dự án dùng EngineAssociation 5.5. Nếu chỉ có phiên bản mới hơn, sao lưu trước khi mở bản sao và cập nhật đường dẫn -UE. Không tự động chuyển đổi bản gốc.
3. Cài Visual Studio 2022 17.10 trở lên với Game development with C++, MSVC v143 x64/x86 (ưu tiên 14.38.33130 cho 5.5), Windows SDK 10.0.22621 và Visual Studio Tools for Unreal Engine. Kiểm tra yêu cầu phiên bản cụ thể qua log UBT. Cập nhật driver DX12. Không cần Node hay trình duyệt để build UE từ dữ liệu có sẵn.
4. Mở PowerShell ở gốc kho. Đọc [hướng dẫn build](UE5_BUILD_GUIDE.md). Dùng Build trước khi mở Editor. Nếu cần IDE, nhấp phải Hem47.uproject rồi Generate Visual Studio project files. Chọn Development Editor và Win64.
5. Với Codex Local, đưa thư mục gốc vào workspace, yêu cầu đọc UE5_MIGRATION_PROGRESS.md và UE5_PENDING_EDITOR_TASKS.md. Lưu log lỗi đầu tiên nếu UBT, UHT hoặc Editor không chạy. Không sửa bản web để khắc phục lỗi UE.

### Chuyển dữ liệu web tùy chọn

Dùng Node 24 và npm ci tại gốc nếu cần chạy lại công cụ. Lấy bản sao một bản ghi từ IndexedDB hem47, object store worlds. Có thể dùng DevTools Application để xác định ID và đoạn sau trong Console của chính trang game. Thay ID bằng giá trị đã chọn. Không chia sẻ bản lưu cá nhân.

```js
const request = indexedDB.open("hem47")
request.onsuccess = () => {
  const db = request.result
  const read = db.transaction("worlds").objectStore("worlds").get("ID")
  read.onsuccess = () => {
    if (read.result) copy(JSON.stringify(read.result))
    db.close()
  }
}
```

Dán clipboard vào tệp world.json UTF-8 ngoài Git. Chạy từ gốc kho.

```powershell
node Migration/data.mjs convert D:\Backups\world.json D:\Backups\bridge.json
```

Tệp đích phải chưa tồn tại. Bản ghi v1 qua compatible được kiểm tra thêm tiền nguyên và mã xe. JSON đích giữ bản gốc trong legacy, gồm túi đồ, quan hệ và cờ truyện nếu có. Tọa độ là chân người chơi, cần cộng độ cao tâm capsule và kiểm mặt nền. Chưa chuyển thành .sav, chưa định vị lại thế giới ở ngoài đoạn mẫu, chưa khôi phục đơn dở hoặc xe tạm. Không xóa dữ liệu trình duyệt.
