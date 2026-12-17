# Đặc tả
Ngày nhận là đơn vị tính chỗ. Ngày 26/12 có 4 SMALL (#6–9), không cộng đêm thứ hai của Milo. Mỗi loại có 4 chỗ BOOKED độc lập. Hủy hoặc hoàn tất trả lại chỗ.
- GET /api/stays theo id tăng, petName chứa chuỗi đã trim, không phân biệt hoa thường. status chỉ BOOKED, CANCELLED, COMPLETED. POST cùng đường dẫn trả 201, tên 1–100 ký tự sau trim, nights nguyên 1–30, SMALL 200000 hoặc LARGE 250000 mỗi đêm.
- POST /api/stays/{id}/cancel giữ bản ghi. POST .../reschedule nhận newDate khác ngày cũ, tối đa hai lần. Ngày tạo và đổi phải đúng YYYY-MM-DD, có thật, từ TODAY. Phí trên giá gốc theo ngày cũ trừ TODAY, âm chặn, 0 thu 30%, 1–2 thu 15%, còn lại miễn phí. Cộng phí và ghi lịch sử nguyên tử, GET .../history theo thứ tự đổi.
- POST .../complete nhận loyaltyCode tùy chọn. PAW10 từ 2 đêm giảm 10% giá gốc tối đa 100000. Thu giá gốc cộng phí trừ giảm. Không giới hạn ngày hoàn tất. GET /api/report?date=YYYY-MM-DD tính chỗ BOOKED và số đơn, bốn tổng tiền COMPLETED theo ngày nhận, kể cả ngày quá khứ.
- Thành công khác trả 200. Lỗi JSON error, 400 dữ liệu sai, 404 thiếu đơn, 409 hết chỗ, vượt lượt, quá ngày cũ hoặc thao tác ghi trên đơn không còn BOOKED.
- Ngoài phạm vi gồm đăng nhập, thanh toán trực tuyến, xóa đơn và quản lý chuồng theo từng đêm.
