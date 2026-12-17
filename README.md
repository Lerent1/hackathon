# PawCare · Quản lý lưu trú thú cưng

Ứng dụng Spring Boot 3.3.5, MySQL 8 và React 18. Dùng JDK 17 hoặc 21, Node 18+ và Gradle Wrapper đi kèm. Xem [phiếu nộp](submission.md), [đặc tả API](REQUIREMENTS.md) và [kế hoạch](PLAN.md).

## Chạy trên Windows PowerShell

Chạy từ thư mục chứa README. Chỉ khởi tạo trên MySQL dành riêng cho bài tập. **init.sql xoá và tạo lại stays, reschedule_logs trong pawcare_db**. Sao lưu trước nếu cần giữ dữ liệu. Có thể mở tập lệnh trong MySQL Workbench hoặc dùng lệnh sau khi mysql có trong PATH.

```powershell
Get-Content pawcare-clinic/database/init.sql | mysql -u root -p
```

Đặt DB_USERNAME, DB_PASSWORD bằng biến môi trường của tiến trình nếu khác mặc định. DB_URL mặc định trỏ tới pawcare_db trên localhost:3306. Giữ PAWCARE_TODAY mặc định 2026-12-20.

```powershell
Set-Location pawcare-clinic/backend
.\gradlew.bat bootRun
```

Kiểm tra http://localhost:8080/api/health. Mở terminal thứ hai từ gốc repo.

```powershell
Set-Location pawcare-clinic/frontend
npm.cmd ci
npm.cmd run build
npm.cmd run dev
```

Mở http://localhost:5173. Nếu cổng 8080 bận, đặt `$env:SERVER_PORT=18080` ở terminal backend và `$env:PAWCARE_PORT=18080` ở terminal frontend trước khi chạy. Trên macOS dùng ./gradlew, npm và export cho biến môi trường.

## Kiểm chứng

Dùng cơ sở dữ liệu thử vừa khởi tạo, chưa thao tác trên giao diện. Kịch bản **thay đổi dữ liệu**, không chạy trên dữ liệu đang sử dụng. Từ thư mục gốc, chạy qua proxy Vite như trong phiếu.

```powershell
$env:PAWCARE_PORT=5173
node verify.mjs --sample
```

Kịch bản dừng tại kiểm tra đầu tiên thất bại. Khi qua đủ 57 yêu cầu, tải lại giao diện và mở lịch sử Milo. Ngày 26/12 có 4 SMALL và 1 LARGE sau khi đổi Lucky. Ngày 29/12 có một đơn hoàn tất, thực thu 630.000 ₫. Muốn chạy lại từ đầu cần nạp lại dữ liệu mẫu trên máy thử.
