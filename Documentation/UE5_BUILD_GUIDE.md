# Build và đóng gói Windows x64

Chưa chạy trên Windows. Sau [cài đặt](UE5_LOCAL_SETUP.md), đóng các phiên Editor của dự án, chạy từng lệnh tại gốc kho, dừng nếu có lỗi. Có thể thêm -UE 'D:\Epic\UE_5.5' cho từng lệnh. Dùng đường dẫn dự án không có khoảng trắng để hạn chế lỗi tham số Python.

```powershell
.\Migration\Windows.ps1 -Step Build
.\Migration\Windows.ps1 -Step Setup
.\Migration\Windows.ps1 -Step Test
.\Migration\Windows.ps1 -Step Play
```

Build gọi Build.bat Hem47Editor Win64 Development. Setup khởi chạy UnrealEditor-Cmd với ExecutePythonScript tạo M_Street, M_Asphalt và level trống /Game/Maps/Hem47Slice khi chưa có. Kiểm tra HEM47_SETUP_OK trong Unreal/Hem47/Saved/Logs/Hem47.log, kiểm tra graph trước khi chạy lại vì script giữ tài sản cũ. Test dùng NullRHI cho nhóm Hem47, xem Saved/Automation. Play chạy map mẫu trong chế độ game. Để chạy PIE mở Hem47.uproject, chọn level trên rồi Play. Esc có thể bị PIE giữ để thoát, dùng Standalone để thử pause.

Mặc định Entry là level khởi động tối thiểu. Sau Setup, chọn Hem47Slice cho Editor Startup Map và Game Default Map trong Maps & Modes, thêm /Game/Maps/Hem47Slice vào Packaging > List of maps to include. Giữ thư mục Migration ở Additional Non-Asset Directories to Package và Art ở Always Cook. Xác nhận DefaultEngine.ini, DefaultGame.ini và các asset mới. Nếu chưa đổi map, Entry vẫn dựng cảnh trong BeginPlay nhưng bản đồ mẫu không được cook mặc định.

```powershell
.\Migration\Windows.ps1 -Step Package -Config Development
# Chỉ sau khi hoàn tất UI và kiểm thử Development
.\Migration\Windows.ps1 -Step Package -Config Shipping
```

Script gọi RunUAT.bat BuildCookRun, đích Saved/Archive theo cấu hình. Trong Editor có thể dùng Platforms > Windows > Package Project. Phân phối cả cây thư mục, không tách riêng Hem47.exe. Kiểm tra Win64, prerequisite, icon, phông tiếng Việt, toàn màn hình, bản đồ, dữ liệu UFS và save ở Saved/SaveGames hoặc %LOCALAPPDATA%\Hem47\Saved\SaveGames trong bản đóng gói. Thử trên máy sạch không có Chrome. Bản Shipping hiện thiếu thông báo gameplay do đang dùng debug message.

### Tạo lại dữ liệu nguồn khi thay đổi game web

```powershell
npm ci
node Migration/data.mjs export
$env:CHROMIUM='C:\Program Files\Google\Chrome\Application\chrome.exe'
node Migration/extract.mjs
node Migration/check.mjs
python Migration/inventory.py
blender -b -t 3 --python-exit-code 1 -P Migration/inspect_mesh.py -- D:\Hem47QA
```

Chạy extract trong bản sao sạch vì tệp h47 được ghi lại. Vite dùng localhost cổng 5196. Captured là điểm dừng chủ động trước batch, phải kiểm tra mã thoát, scene.json và check.mjs. Hook dựa vào tên trong main.js và rental.js. Kiểm tra diff và thứ tự catalog trước khi commit. inventory.py cần clone Git.

Để thử nhập một nguồn đã rà quyền, đặt biến H47_IMPORT thành đường dẫn tuyệt đối FBX, GLB, glTF, OBJ, PNG hoặc TGA rồi chạy Setup. Xóa biến sau đó. Xem kết quả trong /Game/Review. Không đưa bản Dream GLB thử nghiệm vào cùng cảnh với xe runtime. Importer phụ thuộc plugin và bản Editor, cần rà skeleton, đơn vị, LOD và texture bằng tay.
