# HẺM 47 · Đối chiếu từ 43b406e

[Danh mục 468 tệp](UE5_INVENTORY.csv) ghi kích thước, SHA-256, import tĩnh và các khai báo hoặc đề mục nhận diện bằng biểu thức chính quy. Quét bao gồm cả bản Pages, tài sản và công cụ. Việc đọc sâu tập trung vào đường chạy của lát cắt. Chưa kiểm tra thủ công từng dòng, mọi nhánh AI hoặc mọi lỗi lịch sử.

P0 là điều kiện để nghiệm thu lát cắt, P1 cho chiến dịch và P2 cho hoàn thiện. C là kiểm thử GCC độc lập, D là kiểm dữ liệu Node, W là kiểm tra trên logic web liên quan. Dấu — là chưa kiểm. **Mọi hàng đều chưa chạy Unreal**. Cột đích nói rõ phần dự kiến khi chưa làm.

|Nguồn và hành vi|Phụ thuộc|Đích UE|Ưu tiên|Đã làm và giới hạn|Kiểm|
|---|---|---|---|---|---|
|main.js, avenue.js, boulevard.js dựng nhà và phố|batches, visibility.js|ProceduralMesh rồi ISM|P0|Trích khối đặc quanh hẻm, thiếu phố xa, biển hiệu canvas|D|
|network.mjs, lanes.mjs, missions.mjs đường, ngõ, khách|tọa độ mét|Spline|P1|JSON tuyến và điểm, chưa có đường chạy AI|W|
|rental.js, building.mjs, tenant-room.js phòng 201, thang 47/24|height, wake|Room, Door|P0|Tách cánh khỏi khung, dịch 110 cm tức thì. Chưa xác minh che khuất trong UE|D|
|fixtures.js, kitchen.js, stalls.js, garden.js bàn ghế, hàng ăn, cây|vật liệu, local|Static Mesh|P0|Có một phần quán, nội thất, thiếu bếp và cây chi tiết|D|
|collision.mjs, solid-geometry.mjs, bike-body.mjs lối hẹp|grid, height|Chaos, CharacterMovement|P0|Capsule 20,5 × 170 cm, bậc 19 cm, ray cửa. Chưa đối chiếu đủ proxy|D W|
|input.js, mobile.mjs, motion.js đi, nhảy, ngồi|camera, gamepad|Enhanced Input|P0|Bàn phím, chuột. Chưa có gán lại phím, tay cầm|—|
|courier.js, hud.js thao tác và điện thoại|khoảng cách, nhiệm vụ|E, P, ShowOrder và UMG|P0|Một đơn và thông báo debug. Thiếu ứng dụng hoàn chỉnh|C|
|people.js, cast.js, local-model.js, lab/actor.js cư dân|tailoring.js, wardrobe.mjs|Skeletal Mesh|P0|Thảo tĩnh từ resident 18, chưa rig|D|
|routines.mjs, daily.mjs, residents.js, block-life.js lịch khu phố|giờ, ghế, đường|AIController, Smart Objects|P1|17 hồ sơ locals, chưa chạy lịch|W|
|companion.js, alley-animals.js chó mèo|hoạt động khu phố|AnimBP, NavMesh|P1|Chưa nhập rig, hành vi|—|
|anatomy.js, grips.mjs, held-food.js tay cầm đồ|dining.js, diner.js|IK và socket|P1|Chưa chuyển tư thế đũa, khay, điện thoại|W|
|reclining.js, rest.mjs, seated-camera.js giường, võng, ghế|restAnchors|Montage|P1|Mới xuất điểm tựa, thiếu chuyển góc nhìn|—|
|fleet.js, dream.js, cockpit.js thân xe và tay lái|catalog.mjs|Body, Fork, SpotLight|P0|9 mẫu LOD thấp, tách cụm lái và sơn. Thiếu quay bánh và tay lái của tài xế|D|
|drive.mjs, handling.mjs, riding.js lái và phục hồi|garage.mjs, nhiên liệu|DriveStep|P0|Lùi, quét năm phần, bước tối đa 1/120 s. Thiếu số, côn, giảm xóc, thử cột|W|
|ownership.mjs, plate.js, motor-shop.js mua xe|giá, màu, lưu|Buy, SaveGame|P1|Quy tắc và mã biển, chưa có showroom, lựa chọn UI hoặc giao xe|C|
|bike-keys.mjs, inspection.js, tickets.mjs chìa, trộm, CSGT|trạng thái xe|Actor component|P1|Chưa chuyển khóa, phạt, phản ứng|W|
|traffic.js, road-fleet.js, road-signals.js xe, đèn, tránh kẹt|road-users.mjs, signals.mjs|Spline, quản lý giao lộ|P1|Chưa mô phỏng giao thông|W|
|missions.mjs, courier-trust.mjs nhận, lấy, trả, uy tín|shops, khách, thời gian|Shift.h|P0|Đơn đầu, đúng giờ và trễ. Chưa có hủy, phát đơn tiếp hoặc taxi, hàng đặc biệt|C D W|
|day.mjs, economy.mjs, career.mjs tiền, XP, tiền thuê|ledger, balance|int64, SaveGame|P0|Tiền đầu, một khoản thu và mua xe. Thiếu sổ chi và cấp độ đầy đủ|C|
|inventory.mjs, needs.mjs, health.mjs, services.mjs ăn, xăng, thuốc|nhu cầu, HP|Inventory component|P1|Chỉ tiêu hao xăng, còn lại ở JSON gốc khi chuyển save|—|
|world-time.mjs, sky.js, light.js ngày đêm|balance, đồng hồ|Sun và Sky|P0|Tốc độ và góc nắng, chưa có đèn phố|C|
|daily.mjs mất điện ngày chia 4 dư 2|1176–1190 phút|sự kiện chiếu sáng|P1|Chưa chuyển|—|
|rain.js, hydrology.mjs, surface.js mưa, khô và nước|mây, nắng, mái|WeatherChanged, M_Asphalt, Niagara|P0|Trạng thái và tham số ướt. Thiếu hạt, mái che, vũng cục bộ|C|
|graphics.js, quality.js, patina.js, streaming.js chất lượng và LOD|GPU, shader|DX12, TSR, scalability|P2|Chỉ cấu hình. Thiếu kiểm GPU, Lumen, HLOD|—|
|sound.js, street-audio.js âm thanh|Web Audio, voices|MetaSounds|P1|Chưa nhập hay kiểm quyền bản ghi để phát hành lại|—|
|tenant.mjs, ties.mjs, homes.js quan hệ và nhà ở|trí nhớ, ngày|SaveGame, DataTable|P1|Giữ bản gốc trong cầu nối JSON, chưa chạy hệ quan hệ|W|
|courier.js, language.mjs, missions.mjs manh mối 47/0, đơn đáng ngờ|clue, shady|cờ truyện và thoại|P1|Xuất chuỗi mystery, chưa chuyển kích hoạt hoặc hậu quả|D|
|Đường về nhà và Không còn đường về|quyết định cuối|Sequencer|P1|Chưa tìm thấy hai nhánh kết hoàn chỉnh trong mã đã rà. Giữ yêu cầu hai kết, chưa viết thay cốt truyện|—|
|launcher.js, desktop/main.cjs menu, tạm dừng, PC|HTML, Electron|UMG, Pause, UAT|P1|Có phím tạm dừng, thiếu menu sống, thoát, cảnh báo|—|
|language.mjs, profile.mjs, ride-settings.js ngôn ngữ và cấu hình|tùy chọn người chơi|Localization, GameUserSettings|P1|114 khóa song ngữ, thiếu UI và bản dịch còn lại|D|
|worlds.mjs, save.mjs nhiều thế giới và phục hồi|IndexedDB, journal|UH47Save|P0|Slot 0–99, GUID, bản trước, JSON trung gian. Thiếu quản lý, nhập và cứu dữ liệu lỗi|C D|
|collision-view.js, asset-inspector.js kiểm tra mô hình|dev mode|Insights, debug draw|P2|Chưa chuyển giao diện kiểm tra|—|
