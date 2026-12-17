# Phiếu nộp bài · Hackathon 01 · Đề 01

- Nguyễn Trí Thắng · CNTT4
- [GitHub · HN-KS24-CNTT4_AIDD_SS09_MiniPrj](https://github.com/trithangggggggg/HN-KS24-CNTT4_AIDD_SS09_MiniPrj)
- Windows · JDK 21.0.11 (release 17) · Gradle 8.10.2 · Node.js 24.16.0 · MySQL 8.0.46

## 1. Quy trình và cách kiểm chứng

[Quy ước](AGENTS.md), [đặc tả và trường hợp biên](REQUIREMENTS.md), [kế hoạch](PLAN.md) được lưu sau commit gốc và trước khi viết nghiệp vụ. Các commit tiếp theo tách API và MySQL, React, rồi công cụ kiểm thử. Xem [hướng dẫn chạy](README.md).

Kết quả bên dưới lấy từ `node verify.mjs --sample` sau khi nạp init.sql trên MySQL thử nghiệm cổng 3397. Dùng PAWCARE_PORT=5173 cho kịch bản để đi qua Vite tới Spring Boot cổng 18080 do 8080 đang bận. Mọi đường dẫn có tiền tố /api. Chạy tuần tự, không đặt lại dữ liệu giữa ba mục. Với danh sách đơn, kịch bản in ba trường id, petName và status. Các phản hồi khác giữ đầy đủ JSON.
## 2. Quản lý đơn

```text
GET /health  => 200 {"ok":true,"today":"2026-12-20"}
GET /stays  => 200 [[1,"Milo","BOOKED"],[2,"Bong","BOOKED"],[3,"Lucky","BOOKED"],[4,"Kiki","CANCELLED"],[5,"Max","COMPLETED"],[6,"Su","BOOKED"],[7,"Bi","BOOKED"],[8,"Na","BOOKED"],[9,"Xoai","BOOKED"]]
GET /stays?petName=%20milo%20  => 200 [[1,"Milo","BOOKED"]]
GET /stays?petName=ik&status=CANCELLED  => 200 [[4,"Kiki","CANCELLED"]]
GET /stays?status=INVALID  => 400 {"error":"Sai trạng thái"}
POST /stays {"petName":" ","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-26","nights":2} => 400 {"error":"Tên phải có từ 1 đến 100 ký tự"}
POST /stays {"petName":"Bean","ownerName":"","kennelType":"SMALL","checkInDate":"2026-12-26","nights":2} => 400 {"error":"Tên phải có từ 1 đến 100 ký tự"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"XL","checkInDate":"2026-12-26","nights":2} => 400 {"error":"Sai loại chuồng"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-26","nights":0} => 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-26","nights":31} => 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-26","nights":1.5} => 400 {"error":"Số đêm phải là số nguyên từ 1 đến 30"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-02-31","nights":2} => 400 {"error":"Ngày không tồn tại"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-19","nights":2} => 400 {"error":"Ngày nhận không được trước ngày hệ thống"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-2-20","nights":2} => 400 {"error":"Cần ngày theo dạng YYYY-MM-DD"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-26","nights":2} => 409 {"error":"Đã hết chuồng SMALL trong ngày này"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-26","nights":2} => 201 {"id":10,"petName":"Bean","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-26","nights":2,"totalPrice":500000,"totalFee":0,"rescheduleCount":0,"discount":0,"finalAmount":null,"status":"BOOKED"}
POST /stays/10/cancel {} => 200 {"id":10,"petName":"Bean","ownerName":"An","kennelType":"LARGE","checkInDate":"2026-12-26","nights":2,"totalPrice":500000,"totalFee":0,"rescheduleCount":0,"discount":0,"finalAmount":null,"status":"CANCELLED"}
POST /stays/10/cancel {} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays/4/cancel {} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays/5/cancel {} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays/999/cancel {} => 404 {"error":"Không tìm thấy đơn"}
GET /stays?petName=Bean&status=CANCELLED  => 200 [[10,"Bean","CANCELLED"]]
```

## 3. Đổi lịch

```text
POST /stays/1/reschedule {"newDate":"2026-12-25"} => 400 {"error":"Ngày mới phải khác ngày cũ và từ hôm nay"}
POST /stays/1/reschedule {"newDate":"2026-12-19"} => 400 {"error":"Ngày mới phải khác ngày cũ và từ hôm nay"}
POST /stays/1/reschedule {"newDate":"2026-02-31"} => 400 {"error":"Ngày không tồn tại"}
POST /stays/1/reschedule {"newDate":"26/12/2026"} => 400 {"error":"Cần ngày theo dạng YYYY-MM-DD"}
POST /stays/1/reschedule {"newDate":"2026-12-26"} => 409 {"error":"Đã hết chuồng SMALL trong ngày này"}
POST /stays/4/reschedule {"newDate":"2026-12-29"} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays/5/reschedule {"newDate":"2026-12-29"} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays/999/reschedule {"newDate":"2026-12-29"} => 404 {"error":"Không tìm thấy đơn"}
POST /stays/1/reschedule {"newDate":"2026-12-21"} => 200 {"stay":{"id":1,"petName":"Milo","ownerName":"Nguyen Minh Anh","kennelType":"SMALL","checkInDate":"2026-12-21","nights":2,"totalPrice":400000,"totalFee":0,"rescheduleCount":1,"discount":0,"finalAmount":null,"status":"BOOKED"},"fee":0,"history":[{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"}]}
POST /stays/1/reschedule {"newDate":"2026-12-27"} => 200 {"stay":{"id":1,"petName":"Milo","ownerName":"Nguyen Minh Anh","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2,"totalPrice":400000,"totalFee":60000,"rescheduleCount":2,"discount":0,"finalAmount":null,"status":"BOOKED"},"fee":60000,"history":[{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"},{"id":2,"stayId":1,"oldDate":"2026-12-21","newDate":"2026-12-27","daysBefore":1,"fee":60000,"changedOn":"2026-12-20"}]}
POST /stays/1/reschedule {"newDate":"2026-12-28"} => 409 {"error":"Đã đổi đủ hai lần"}
GET /stays/1/history  => 200 [{"id":1,"stayId":1,"oldDate":"2026-12-25","newDate":"2026-12-21","daysBefore":5,"fee":0,"changedOn":"2026-12-20"},{"id":2,"stayId":1,"oldDate":"2026-12-21","newDate":"2026-12-27","daysBefore":1,"fee":60000,"changedOn":"2026-12-20"}]
POST /stays/2/reschedule {"newDate":"2026-12-29"} => 200 {"stay":{"id":2,"petName":"Bong","ownerName":"Tran Quoc Bao","kennelType":"SMALL","checkInDate":"2026-12-29","nights":3,"totalPrice":600000,"totalFee":90000,"rescheduleCount":1,"discount":0,"finalAmount":null,"status":"BOOKED"},"fee":90000,"history":[{"id":3,"stayId":2,"oldDate":"2026-12-22","newDate":"2026-12-29","daysBefore":2,"fee":90000,"changedOn":"2026-12-20"}]}
POST /stays/3/reschedule {"newDate":"2026-12-26"} => 200 {"stay":{"id":3,"petName":"Lucky","ownerName":"Le Thu Ha","kennelType":"LARGE","checkInDate":"2026-12-26","nights":2,"totalPrice":500000,"totalFee":150000,"rescheduleCount":1,"discount":0,"finalAmount":null,"status":"BOOKED"},"fee":150000,"history":[{"id":4,"stayId":3,"oldDate":"2026-12-20","newDate":"2026-12-26","daysBefore":0,"fee":150000,"changedOn":"2026-12-20"}]}
GET /stays/999/history  => 404 {"error":"Không tìm thấy đơn"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-21","nights":1} => 201 {"id":11,"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-21","nights":1,"totalPrice":200000,"totalFee":0,"rescheduleCount":0,"discount":0,"finalAmount":null,"status":"BOOKED"}
POST /stays/11/reschedule {"newDate":"2026-12-20"} => 200 {"stay":{"id":11,"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-20","nights":1,"totalPrice":200000,"totalFee":30000,"rescheduleCount":1,"discount":0,"finalAmount":null,"status":"BOOKED"},"fee":30000,"history":[{"id":5,"stayId":11,"oldDate":"2026-12-21","newDate":"2026-12-20","daysBefore":1,"fee":30000,"changedOn":"2026-12-20"}]}
POST /stays/11/reschedule {"newDate":"2026-12-28"} => 200 {"stay":{"id":11,"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-28","nights":1,"totalPrice":200000,"totalFee":90000,"rescheduleCount":2,"discount":0,"finalAmount":null,"status":"BOOKED"},"fee":60000,"history":[{"id":5,"stayId":11,"oldDate":"2026-12-21","newDate":"2026-12-20","daysBefore":1,"fee":30000,"changedOn":"2026-12-20"},{"id":6,"stayId":11,"oldDate":"2026-12-20","newDate":"2026-12-28","daysBefore":0,"fee":60000,"changedOn":"2026-12-20"}]}
```

## 4. Thanh toán và báo cáo

```text
POST /stays/2/complete {"loyaltyCode":"BAD"} => 400 {"error":"Chỉ áp dụng PAW10 cho đơn từ hai đêm"}
POST /stays/6/complete {"loyaltyCode":"PAW10"} => 400 {"error":"Chỉ áp dụng PAW10 cho đơn từ hai đêm"}
POST /stays/2/complete {"loyaltyCode":"PAW10"} => 200 {"id":2,"petName":"Bong","ownerName":"Tran Quoc Bao","kennelType":"SMALL","checkInDate":"2026-12-29","nights":3,"totalPrice":600000,"totalFee":90000,"rescheduleCount":1,"discount":60000,"finalAmount":630000,"status":"COMPLETED"}
POST /stays/2/complete {"loyaltyCode":""} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays/4/complete {"loyaltyCode":""} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays/999/complete {"loyaltyCode":""} => 404 {"error":"Không tìm thấy đơn"}
POST /stays/2/reschedule {"newDate":"2026-12-31"} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays/2/cancel {} => 409 {"error":"Chỉ được thao tác trên đơn BOOKED"}
POST /stays {"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-30","nights":30} => 201 {"id":12,"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-30","nights":30,"totalPrice":6000000,"totalFee":0,"rescheduleCount":0,"discount":0,"finalAmount":null,"status":"BOOKED"}
POST /stays/12/complete {"loyaltyCode":"PAW10"} => 200 {"id":12,"petName":"Bean","ownerName":"An","kennelType":"SMALL","checkInDate":"2026-12-30","nights":30,"totalPrice":6000000,"totalFee":0,"rescheduleCount":0,"discount":100000,"finalAmount":5900000,"status":"COMPLETED"}
POST /stays/1/complete {} => 200 {"id":1,"petName":"Milo","ownerName":"Nguyen Minh Anh","kennelType":"SMALL","checkInDate":"2026-12-27","nights":2,"totalPrice":400000,"totalFee":60000,"rescheduleCount":2,"discount":0,"finalAmount":460000,"status":"COMPLETED"}
GET /report?date=2026-12-29  => 200 {"date":"2026-12-29","small":{"used":0,"free":4,"total":4},"large":{"used":0,"free":4,"total":4},"completedCount":1,"totalPrice":600000,"totalFee":90000,"discount":60000,"finalAmount":630000}
GET /report?date=2026-12-26  => 200 {"date":"2026-12-26","small":{"used":4,"free":0,"total":4},"large":{"used":1,"free":3,"total":4},"completedCount":0,"totalPrice":0,"totalFee":0,"discount":0,"finalAmount":0}
GET /report?date=2026-12-15  => 200 {"date":"2026-12-15","small":{"used":0,"free":4,"total":4},"large":{"used":0,"free":4,"total":4},"completedCount":1,"totalPrice":500000,"totalFee":0,"discount":0,"finalAmount":500000}
GET /report  => 400 {"error":"Cần ngày theo dạng YYYY-MM-DD"}
GET /report?date=2026-02-31  => 400 {"error":"Ngày không tồn tại"}
GET /report?date=2026-2-01  => 400 {"error":"Cần ngày theo dạng YYYY-MM-DD"}
57 HTTP checks passed
```

Trên Chrome, lọc tên ` milo ` cho một kết quả Milo. Mở lịch sử #1 thấy hai lần đổi. Sau khi tải lại, bảng vẫn hiển thị phí 60.000 ₫ cho hai lần đổi của Milo và thực thu 630.000 ₫ cho Bong. Báo cáo 26/12 hiển thị SMALL 4/4 và LARGE 1/4.

## 5. Phản biện sample-agent.diff

| STT | Vị trí lỗi | Hậu quả | Cách sửa |
|---|---|---|---|
| 1 | cancelStay bỏ điều kiện kiểm tra BOOKED trước setStatus | Có thể huỷ lại #4 hoặc chuyển #5 từ COMPLETED sang CANCELLED, làm mất doanh thu trong báo cáo. | Tìm đơn, trả 404 nếu thiếu. Khoá bản ghi trong giao dịch, trả 409 nếu khác BOOKED rồi mới đổi trạng thái. |
| 2 | rescheduleStay gọi countByCheckInDateAndStatus, thiếu kennelType | Bốn SMALL ngày 26/12 chặn cả Lucky dù LARGE còn trống. | Đếm BOOKED theo ngày mới và loại chuồng của đơn, bảo vệ kiểm tra và ghi trong cùng giao dịch. Trả 409 khi đủ 4 cùng loại. |
| 3 | daysBefore dùng DAYS.between(stay.getCheckInDate(), newDate) | #2 dời từ 22 sang 29 tính ra 7 ngày và miễn phí, dù báo trước 2 ngày phải thu 90.000 ₫. Đơn quá ngày cũng có thể lọt. | Dùng DAYS.between(today, oldDate). Âm trả 409, 0 thu 30%, 1–2 thu 15%, từ 3 miễn phí. Làm tròn trên totalPrice. |

Khi triển khai đổi lịch, cần kiểm tra thêm ngày mới khác ngày cũ và từ TODAY. Phần trả về List.of() trong mẫu cũng chưa đáp ứng yêu cầu lưu lịch sử. Bản triển khai ghi reschedule_logs cùng giao dịch với đơn và truy vấn lịch sử theo id tăng dần.

## 6. Rà soát và build

Gradle build thành công. Gradle báo test NO-SOURCE, kiểm thử tích hợp chạy bằng Node ở các mục trên. Dưới đây là ảnh chụp trạng thái Git trước commit ghi phiếu nộp. So sánh từ commit gốc bao gồm tài liệu, mã nguồn, schema, Gradle Wrapper và kịch bản kiểm tra. Không thay đổi sample-agent.diff.

```text
git log --oneline
a3a0a51 Enable wrapper URL validation and normalize test script encoding
36b4b75 Add Gradle wrapper, setup guide and reproducible MySQL API checks
d840c38 Connect React forms, action dialogs, filters and report to the API
f5e857b Implement transactional bookings, rescheduling history, checkout and daily reporting
27b7c65 Specify domain boundaries, agent rules and verification plan
c4e9201 Import original PawCare starter and assessment templates
git diff --stat c4e9201 HEAD
 AGENTS.md                                          |   5 +
 PLAN.md                                            |   5 +
 README.md                                          |  40 +++
 REQUIREMENTS.md                                    |   7 +
 pawcare-clinic/backend/build.gradle                |   7 +-
 .../backend/gradle/wrapper/gradle-wrapper.jar      | Bin 0 -> 43583 bytes
 .../gradle/wrapper/gradle-wrapper.properties       |   7 +
 pawcare-clinic/backend/gradlew                     | 252 +++++++++++++++++
 pawcare-clinic/backend/gradlew.bat                 |  94 +++++++
 .../main/java/com/pawcare/stay/LogRepository.java  |   8 +
 .../main/java/com/pawcare/stay/RescheduleLog.java  |  17 ++
 .../src/main/java/com/pawcare/stay/Stay.java       |  31 +++
 .../main/java/com/pawcare/stay/StayController.java |  60 ++++
 .../main/java/com/pawcare/stay/StayRepository.java |  19 ++
 .../main/java/com/pawcare/stay/StayService.java    | 160 +++++++++++
 pawcare-clinic/database/init.sql                   |  20 +-
 pawcare-clinic/frontend/src/App.jsx                | 310 +++++++++++----------
 pawcare-clinic/frontend/src/styles.css             |  90 +++---
 pawcare-clinic/frontend/vite.config.js             |   2 +-
 verify.mjs                                         |  76 +++++
 20 files changed, 1013 insertions(+), 197 deletions(-)
git status
On branch main
nothing to commit, working tree clean
npm run build

> pawcare-frontend@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 31 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.42 kB │ gzip:  0.28 kB
dist/assets/index-aUcNt37u.css    2.58 kB │ gzip:  1.16 kB
dist/assets/index-FSs8Ym1a.js   149.83 kB │ gzip: 48.55 kB
✓ built in 619ms
```
